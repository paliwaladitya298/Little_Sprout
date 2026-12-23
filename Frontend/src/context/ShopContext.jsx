import { useEffect, useState } from 'react';
import localProducts from '../data/products.json';
import { shopRequest, usesShopApi } from '../shopApi.js';

import { ShopContext } from "./useShop";
const storageKey = 'little-sprout-shop-v1';
const deliveryFee = 49;

function loadShop() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    return { cart: saved?.cart ?? {}, orders: saved?.orders ?? [] };
  } catch {
    return { cart: {}, orders: [] };
  }
}

export default function ShopContextProvider({ children }) {
  const [shop, setShop] = useState(loadShop);
  const [search, setSearch] = useState('');
  const [products, setProducts] = useState(localProducts);
  const [catalogStatus, setCatalogStatus] = useState(usesShopApi ? 'loading' : 'local');

  useEffect(() => {
    if (!usesShopApi) return;
    const controller = new AbortController();
    shopRequest('/api/products', { signal: controller.signal }).then((catalog) => {
      if (!Array.isArray(catalog) || !catalog.length) throw new Error('Catalog is empty');
      setProducts(catalog);
      setCatalogStatus('ready');
    }).catch(() => {
      if (!controller.signal.aborted) setCatalogStatus('unavailable');
    });
    return () => controller.abort();
  }, []);

  const cartLines = products.flatMap((product) =>
    product.sizes.flatMap((size) => {
      const quantity = shop.cart[product.id]?.[size] ?? 0;
      return quantity > 0 ? [{ product, size, quantity }] : [];
    }),
  );
  const count = cartLines.reduce((sum, line) => sum + line.quantity, 0);
  const subtotal = cartLines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(shop));
    } catch {
      // The shop still works in memory when storage is unavailable.
    }
  }, [shop]);

  function changeQuantity(id, size, delta) {
    setShop((previous) => {
      const sizes = { ...previous.cart[id] };
      const quantity = (sizes[size] ?? 0) + delta;
      if (quantity > 0) sizes[size] = quantity;
      else delete sizes[size];
      const cart = { ...previous.cart };
      if (Object.keys(sizes).length) cart[id] = sizes;
      else delete cart[id];
      return { ...previous, cart };
    });
  }

  async function placeOrder(delivery, requestId) {
    if (!cartLines.length) throw new Error('Your bag is empty.');
    const items = cartLines.map(({ product, size, quantity }) => ({ id: product.id, name: product.name, size, quantity }));
    let order;

    if (usesShopApi) {
      if (catalogStatus !== 'ready') throw new Error('The shop catalog is unavailable. Please reload and try again.');
      order = await shopRequest('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requestId, delivery, items: items.map(({ id, size, quantity }) => ({ id, size, quantity })) }),
      });
    } else {
      order = { id: requestId.slice(0, 8), date: new Date().toISOString(), total: subtotal + deliveryFee, items };
    }

    setShop((previous) => {
      if (previous.orders.some(({ id }) => id === order.id)) return previous;
      const cart = { ...previous.cart };
      for (const { id, size, quantity } of items) {
        const sizes = { ...cart[id] };
        const remaining = (sizes[size] ?? 0) - quantity;
        if (remaining > 0) sizes[size] = remaining;
        else delete sizes[size];
        if (Object.keys(sizes).length) cart[id] = sizes;
        else delete cart[id];
      }
      return { cart, orders: [order, ...previous.orders] };
    });
  }

  return (
    <ShopContext.Provider value={{
      products, search, setSearch, cartLines, count, subtotal, deliveryFee, catalogStatus, usesShopApi,
      orders: shop.orders, changeQuantity, placeOrder,
    }}>
      {children}
    </ShopContext.Provider>
  );
}
