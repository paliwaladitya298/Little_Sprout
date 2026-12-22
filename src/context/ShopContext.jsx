import { useEffect, useState } from 'react';
import products from '../data/products.json';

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

  function placeOrder() {
    if (!cartLines.length) return;
    const order = {
      id: crypto.randomUUID().slice(0, 8),
      date: new Date().toISOString(),
      total: subtotal + deliveryFee,
      items: cartLines.map(({ product, size, quantity }) => ({ id: product.id, name: product.name, size, quantity })),
    };
    setShop((previous) => ({ cart: {}, orders: [order, ...previous.orders] }));
  }

  return (
    <ShopContext.Provider value={{
      products, search, setSearch, cartLines, count, subtotal, deliveryFee,
      orders: shop.orders, changeQuantity, placeOrder,
    }}>
      {children}
    </ShopContext.Provider>
  );
}
