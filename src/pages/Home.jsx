import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const FEATURED_CATEGORIES = [
  { slug: 'smartphones', name: 'Smartphones' },
  { slug: 'laptops', name: 'Laptops' },
  { slug: 'fragrances', name: 'Fragrances' },
  { slug: 'furniture', name: 'Furniture' },
  { slug: 'groceries', name: 'Groceries' },
  { slug: 'mens-shirts', name: "Men's Shirts" },
];

function Home({ onAddToCart }) {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    async function loadFeatured() {
      try {
        setLoading(true);
        setError('');
        const res = await fetch('https://dummyjson.com/products?limit=6');
        if (!res.ok) {
          throw new Error('Could not load products.');
        }
        const data = await res.json();
        setFeaturedProducts(data.products || []);
      } catch (err) {
        setError(err.message || 'Something went wrong loading products.');
      } finally {
        setLoading(false);
      }
    }

    loadFeatured();
  }, []);

  function handleCategoryClick(slug) {
    navigate('/browse', { state: { selectedCategory: slug } });
  }

  return (
    <main className="page-container">
      <section className="hero-section">
        <p className="hero-tag">New Arrivals</p>
        <h1>Everyday Essentials &amp; Gear</h1>
        <p className="hero-text">
          Browse items across tech, home, and daily goods, open any product for
          full specs, and build your cart.
        </p>
        <div className="hero-actions">
          <Link to="/browse" className="primary-btn">
            Browse All Products
          </Link>
        </div>
      </section>

      <section className="home-section">
        <div className="section-head">
          <h2>Shop by Category</h2>
        </div>

        <div className="category-grid">
          {FEATURED_CATEGORIES.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              className="category-card"
              onClick={() => handleCategoryClick(cat.slug)}
            >
              <span className="category-title">{cat.name}</span>
              <span className="category-sub">Explore items →</span>
            </button>
          ))}
        </div>
      </section>

      <section className="home-section">
        <div className="section-head">
          <h2>Featured Products</h2>
          <Link to="/browse" className="text-link">See all</Link>
        </div>

        {loading && <p className="status-msg">Loading featured products...</p>}
        {error && <p className="error-msg">{error}</p>}

        {!loading && !error && (
          <div className="product-grid">
            {featuredProducts.map((item) => (
              <div key={item.id} className="product-card">
                <Link to={`/product/${item.id}`} className="product-img-wrap">
                  <img
                    src={item.thumbnail}
                    alt={item.title}
                    className="product-img"
                  />
                </Link>

                <div className="product-info">
                  <span className="product-category">{item.category}</span>
                  <Link to={`/product/${item.id}`} className="product-title">
                    {item.title}
                  </Link>
                  <p className="product-price">${item.price.toFixed(2)}</p>
                </div>

                <div className="product-actions">
                  <button
                    type="button"
                    className="primary-btn small-btn"
                    onClick={() => onAddToCart(item, 1)}
                  >
                    Add to Cart
                  </button>
                  <Link to={`/product/${item.id}`} className="secondary-btn small-btn">
                    Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default Home;