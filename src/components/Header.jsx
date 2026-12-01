import { Link } from 'react-router-dom';

/**
 * Shared site header displayed across all views.
 * Includes logo link to Home, main navigation links, About modal trigger, and live cart count.
 */
function Header({ cartCount, onOpenAbout }) {
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link to="/" className="site-logo">
          Northbound Goods
        </Link>

        <nav className="main-nav">
          <Link to="/" className="nav-link">Home</Link>
          <Link to="/browse" className="nav-link">Browse</Link>
          <button type="button" className="nav-link nav-btn" onClick={onOpenAbout}>
            About
          </button>
        </nav>

        <Link to="/cart" className="cart-link">
          Cart <span className="cart-badge">{cartCount}</span>
        </Link>
      </div>
    </header>
  );
}

export default Header;