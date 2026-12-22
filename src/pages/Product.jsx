import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useShop } from '../context/useShop';
import { money } from '../format';
import ProductItem from '../components/ProductItem';

function ProductDetails({ product, related }) {
  const [size, setSize] = useState('');
  const { changeQuantity } = useShop();

  function addToBag() {
    if (!size) return;
    changeQuantity(product.id, size, 1);
    toast.success('Added to your bag');
  }

  return (
    <section className="page">
      <Link className="text-link" to="/collection">Back to shop</Link>
      <div className="product-detail">
        <div className="product-image"><img src={product.image} alt={product.name} /></div>
        <div className="detail-copy">
          <p className="eyebrow">{product.category}</p>
          <h1>{product.name}</h1>
          <p className="detail-price">{money(product.price)}</p>
          <p>{product.description}</p>
          <fieldset><legend>Select a size</legend><div className="sizes">{product.sizes.map((item) => (
            <label key={item}><input type="radio" name="product-size" value={item} checked={size === item} onChange={() => setSize(item)} /><span>{item}</span></label>
          ))}</div></fieldset>
          <button className="button" disabled={!size} onClick={addToBag}>Add to bag</button>
        </div>
      </div>
      {!!related.length && <section className="related"><h2>More in {product.category.toLowerCase()}</h2><div className="product-grid">{related.map((item) => <ProductItem key={item.id} product={item} />)}</div></section>}
    </section>
  );
}

export default function Product() {
  const { productId } = useParams();
  const { products } = useShop();
  const product = products.find((item) => item.id === productId);
  if (!product) return <section className="page"><h1>Product unavailable</h1><Link className="button" to="/collection">Return to shop</Link></section>;
  return <ProductDetails key={product.id} product={product} related={products.filter((item) => item.id !== product.id && item.category === product.category)} />;
}
