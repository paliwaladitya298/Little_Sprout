import { useShop } from '../context/useShop';
import { money } from '../format';

export default function CartTotal({ children }) {
  const { subtotal, deliveryFee } = useShop();
  return (
    <aside className="panel summary">
      <h2>Order summary</h2>
      <dl>
        <div><dt>Subtotal</dt><dd>{money(subtotal)}</dd></div>
        <div><dt>Delivery</dt><dd>{money(subtotal ? deliveryFee : 0)}</dd></div>
        <div className="summary-total"><dt>Total</dt><dd>{money(subtotal ? subtotal + deliveryFee : 0)}</dd></div>
      </dl>
      {children}
    </aside>
  );
}
