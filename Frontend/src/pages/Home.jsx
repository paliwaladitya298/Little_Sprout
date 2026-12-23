import { Link } from 'react-router-dom';
import { useShop } from '../context/useShop';
import localProducts from '../data/products.json';
import ProductItem from '../components/ProductItem';

export default function Home() {
  const { products } = useShop();
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">The kidswear collection</p>
          <h1>Made for little<br />adventures<span>.</span></h1>
          <p>Play-ready layers, sunny prints and soft everyday favourites for babies and kids.</p>
          <Link className="button" to="/collection">Shop the collection</Link>
        </div>
        <div className="hero-photos">
          <img src={localProducts[0].image} alt="Cream kids’ T-shirt with a bright sun print" />
          <img src={localProducts[4].image} alt="Terracotta children’s dungarees" />
          <span aria-hidden="true">✳</span>
        </div>
      </section>
      <section className="home-catalog">
        <div className="section-heading">
          <h2>Shop the collection</h2>
          <Link className="text-link" to="/collection">Browse and filter</Link>
        </div>
        <div className="product-grid">{products.map((product) => <ProductItem key={product.id} product={product} />)}</div>
      </section>
    </>
  );
}
