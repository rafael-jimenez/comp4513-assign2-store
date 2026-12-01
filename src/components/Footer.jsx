import { Link } from 'react-router-dom';

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <p>COMP 4513 Assignment 2 - Rafael Jimenez</p>
        <div className="footer-links">
          <Link to="/">Home</Link>
          <Link to="/browse">Browse</Link>
          <Link to="/cart">Cart</Link>
          <a
            href="https://github.com/rafael-jimenez/comp4513-assign2-store.git"
            target="_blank"
            rel="noreferrer"
          >
            GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}

export default Footer;