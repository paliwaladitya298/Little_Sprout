import { Link } from 'react-router-dom';
import { money } from '../format.js';

export default function ProductItem({ product }) {
  const { id, name, image, category, price } = product;
  return (
    <Link className="product-card" to={`/product/${id}`}>
      <div className="product-image"><img src={image} alt={name} width="360" height="360" /></div>
      <div className="product-meta">
        <div><span className="product-category">{category}</span><h3>{name}</h3></div>
        <strong>{money(price)}</strong>
      </div>
    </Link>
  );
}
