import { Link } from 'react-router-dom';

export default function Login() {
  return (
    <section className="page narrow">
      <h1>Your account</h1>
      <div className="panel">
        <p>You can browse, add items to your bag and place demo orders as a guest.</p>
        <Link className="button" to="/orders">View demo orders</Link>
      </div>
    </section>
  );
}
