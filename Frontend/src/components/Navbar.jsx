import { Link, NavLink } from 'react-router-dom';
import { useShop } from '../context/useShop';

export default function Navbar() {
  const { count } = useShop();
  return (
    <header className="site-header">
      <div className="frame header-layout">
        <Link className="brand" to="/"><span className="brand-mark" aria-hidden="true">✿</span> little sprout<span>.</span></Link>
        <nav aria-label="Main navigation">
          <NavLink end to="/">Home</NavLink>
          <NavLink to="/collection">Shop</NavLink>
          <NavLink to="/about">About</NavLink>
          <NavLink to="/login">Account</NavLink>
        </nav>
        <Link className="bag-link" to="/cart">Bag <span>{count}</span></Link>
      </div>
    </header>
  );
}
