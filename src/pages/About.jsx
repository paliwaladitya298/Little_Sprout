import { Link } from 'react-router-dom';
import { useShop } from '../context/useShop';

export default function About() {
  const { products } = useShop();
  return (
    <section className="page">
      <div className="story">
        <div className="story-copy">
          <h1>About Little Sprout</h1>
          <p>Little Sprout is a kidswear collection for ordinary days and special ones, from baby's first romper to play clothes and festive sets.</p>
          <Link className="button" to="/collection">Explore kidswear</Link>
        </div>
        <div className="product-image"><img src={products[3].image} alt="Yellow floral children’s dress" /></div>
      </div>
    </section>
  );
}
