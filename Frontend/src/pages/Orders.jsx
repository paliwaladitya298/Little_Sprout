import { Link } from 'react-router-dom';
import { useShop } from '../context/useShop';
import { money } from '../format';

export default function Orders() {
  const { orders } = useShop();
  return (
    <section className="page">
      <h1>Your orders</h1>
      {orders.length ? <div className="order-list">{orders.map((order) => (
        <article className="panel" key={order.id}>
          <div className="section-heading"><h2>{order.status === 'received' ? 'Order' : 'Demo order'} #{order.id.slice(0, 8)}</h2><strong>{money(order.total)}</strong></div>
          <p>{new Date(order.date).toLocaleDateString('en-IN')}</p>
          <ul>{order.items.map((item) => <li key={`${item.id}-${item.size}`}>{item.quantity} × {item.name} · {item.size}</li>)}</ul>
        </article>
      ))}</div> : <div className="panel"><p>Orders placed in this browser will appear here.</p><Link className="button" to="/collection">Browse kidswear</Link></div>}
    </section>
  );
}
