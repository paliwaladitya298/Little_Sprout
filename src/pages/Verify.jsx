import { Link } from 'react-router-dom';

export default function Verify() {
  return (
    <section className="page narrow">
      <h1>Payment status</h1>
      <div className="panel">
        <p>Demo orders are recorded in your browser during checkout.</p>
        <Link className="button" to="/orders">View demo orders</Link>
      </div>
    </section>
  );
}
