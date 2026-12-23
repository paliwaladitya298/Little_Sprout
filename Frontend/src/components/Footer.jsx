import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="frame footer-layout">
        <Link className="brand" to="/"><span className="brand-mark" aria-hidden="true">✿</span> little sprout<span>.</span></Link>
        <nav aria-label="Footer navigation">
          <Link to="/collection">Shop</Link>
          <Link to="/contact">Help</Link>
          <Link to="/orders">Orders</Link>
          <Link to="/login">Account</Link>
        </nav>
      </div>
    </footer>
  );
}
