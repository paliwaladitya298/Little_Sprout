import { Link } from 'react-router-dom';
import localProducts from '../data/products.json';

export default function About() {
  return (
    <section className="page">
      <div className="story">
        <div className="story-copy">
          <h1>About Little Sprout</h1>
          <p>Little Sprout is a kidswear collection for ordinary days and special ones, from baby's first romper to play clothes and festive sets.</p>
          <Link className="button" to="/collection">Explore kidswear</Link>
        </div>
        <div className="product-image"><img src={localProducts[3].image} alt="Yellow floral children’s dress" /></div>
      </div>
    </section>
  );
}
