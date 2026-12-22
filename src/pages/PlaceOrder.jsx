import { Link, useNavigate } from 'react-router-dom';
import { useShop } from '../context/useShop';
import CartTotal from '../components/CartTotal';

export default function PlaceOrder() {
  const { count, placeOrder } = useShop();
  const navigate = useNavigate();

  function submit(event) {
    event.preventDefault();
    placeOrder();
    navigate('/orders');
  }

  return (
    <section className="page">
      <h1>Checkout</h1>
      {count ? <div className="checkout-layout">
        <form className="panel checkout-form" id="demo-checkout" onSubmit={submit}>
          <h2>Delivery details</h2>
          <p>This is a demo checkout. Use sample details. Your order is saved in this browser.</p>
          <label className="field"><span>Full name</span><input name="name" required /></label>
          <label className="field"><span>Street address</span><input name="address" required /></label>
          <label className="field"><span>City</span><input name="city" required /></label>
          <label className="field"><span>PIN code</span><input name="postalCode" inputMode="numeric" pattern="[0-9]{6}" title="Enter a 6-digit PIN code" required /></label>
        </form>
        <CartTotal><button className="button" type="submit" form="demo-checkout">Place demo order</button></CartTotal>
      </div> : <div className="panel"><p>Add something to your bag before checking out.</p><Link className="button" to="/collection">Shop kidswear</Link></div>}
    </section>
  );
}
