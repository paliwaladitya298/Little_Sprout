import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useShop } from '../context/useShop';
import CartTotal from '../components/CartTotal';

export default function PlaceOrder() {
  const { count, placeOrder, cartLines, usesShopApi, catalogStatus } = useShop();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const checkout = useRef(null);
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    if (pending) return;
    const delivery = Object.fromEntries(new FormData(event.currentTarget));
    const bag = cartLines.map(({ product, size, quantity }) => [product.id, size, quantity]);
    const signature = JSON.stringify({ delivery, bag });
    if (checkout.current?.signature !== signature) {
      checkout.current = { signature, requestId: crypto.randomUUID() };
    }
    setPending(true);
    setError('');
    try {
      await placeOrder(delivery, checkout.current.requestId);
      navigate('/orders');
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : 'Unable to place the order. Please try again.');
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="page">
      <h1>Checkout</h1>
      {count ? <div className="checkout-layout">
        <form className="panel checkout-form" id="demo-checkout" onSubmit={submit}>
          <h2>Delivery details</h2>
          <p>{usesShopApi ? 'Your order is recorded by Little Sprout. This checkout does not collect payment.' : 'This is a demo checkout. Use sample details. Your order is saved in this browser.'}</p>
          {catalogStatus === 'unavailable' && <p role="alert">The shop catalog is unavailable. Reload the page before checking out.</p>}
          {error && <p role="alert">{error}</p>}
          <label className="field"><span>Full name</span><input name="name" required /></label>
          <label className="field"><span>Street address</span><input name="address" required /></label>
          <label className="field"><span>City</span><input name="city" required /></label>
          <label className="field"><span>PIN code</span><input name="postalCode" inputMode="numeric" pattern="[0-9]{6}" title="Enter a 6-digit PIN code" required /></label>
        </form>
        <CartTotal><button className="button" type="submit" form="demo-checkout" disabled={pending || (usesShopApi && catalogStatus !== 'ready')}>
          {pending ? 'Placing order…' : usesShopApi ? 'Place order' : 'Place demo order'}
        </button></CartTotal>
      </div> : <div className="panel"><p>Add something to your bag before checking out.</p><Link className="button" to="/collection">Shop kidswear</Link></div>}
    </section>
  );
}
