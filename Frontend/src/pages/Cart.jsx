import { Link } from 'react-router-dom';
import { useShop } from '../context/useShop';
import CartTotal from '../components/CartTotal';
import { money } from '../format';

export default function Cart() {
  const { cartLines, changeQuantity } = useShop();
  return (
    <section className="page">
      <h1>Your bag</h1>
      {cartLines.length ? (
        <div className="checkout-layout">
          <ul className="cart-list">
            {cartLines.map(({ product, size, quantity }) => (
              <li className="cart-line" key={`${product.id}-${size}`}>
                <Link to={`/product/${product.id}`}><img src={product.image} alt={product.name} /></Link>
                <div><Link className="cart-name" to={`/product/${product.id}`}>{product.name}</Link><p>Size {size}</p><strong>{money(product.price * quantity)}</strong></div>
                <div className="quantity">
                  <button type="button" aria-label={`Decrease quantity of ${product.name}, size ${size}`} onClick={() => changeQuantity(product.id, size, -1)}>−</button>
                  <span aria-live="polite">{quantity}</span>
                  <button type="button" aria-label={`Increase quantity of ${product.name}, size ${size}`} onClick={() => changeQuantity(product.id, size, 1)}>+</button>
                </div>
              </li>
            ))}
          </ul>
          <CartTotal><Link className="button" to="/place-order">Continue to checkout</Link></CartTotal>
        </div>
      ) : <div className="panel"><p>Your bag is empty.</p><Link className="button" to="/collection">Browse kidswear</Link></div>}
    </section>
  );
}
