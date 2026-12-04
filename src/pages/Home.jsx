import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const SPOTLIGHT_CATEGORIES = [
  { slug: 'beauty', label: 'Beauty' },
  { slug: 'fragrances', label: 'Fragrances' },
  { slug: 'furniture', label: 'Furniture' },
  { slug: 'groceries', label: 'Groceries' },
  { slug: 'home-decoration', label: 'Home Decor' },
  { slug: 'smartphones', label: 'Smartphones' },
];

function Home({ onAddToCart }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    async function loadCatalog() {
      try {
        setLoading(true);
        setError('');

        const res = await fetch('https://dummyjson.com/products?limit=100');
        if (!res.ok) {
          throw new Error('Could not load products from the catalog.');
        }

        const data = await res.json();
        setProducts(data.products || []);
      } catch (err) {
        setError(err.message || 'Failed to load products.');
      } finally {
        setLoading(false);
      }
    }

    loadCatalog();
  }, []);

  function handleCategoryPick(slug) {
    navigate('/browse', { state: { selectedCategory: slug } });
  }

  const spotlightProducts = products.slice(0, 3);
  const gridProducts = products.slice(3, 9);
  const heroBannerUrl =
    products[0]?.images?.[0] || products[0]?.thumbnail || '';

  return (
    <main className="page-container">
      <section className="hero-banner">
        <div className="hero-copy">
          <span className="eyebrow-tag">Curated Catalog &bull; 100 Items</span>
          <h1>Find what you need without digging through clutter.</h1>
          <p>
            Explore everyday goods, tech, home pieces, and personal care from
            the DummyJSON catalog. Open any item for full specs and reviews or
            jump straight into browsing.
          </p>
          <div className="hero-actions">
            <Link to="/browse" className="primary-btn">
              Browse Full Catalog
            </Link>
            <Link to="/cart" className="secondary-btn">
              Go to Cart
            </Link>
          </div>
        </div>

        <div className="hero-visual">
          {heroBannerUrl ? (
            <img
              src={heroBannerUrl}
              alt={products[0]?.title || 'Featured catalog item'}
              className="hero-main-img"
            />
          ) : (
            <div className="hero-placeholder">Storefront Showcase</div>
          )}
        </div>
      </section>

      <section className="home-section">
        <div className="section-head">
          <h2>Shop by Category</h2>
          <Link to="/browse" className="text-link">
            View all categories →
          </Link>
        </div>

        <div className="category-strip">
          {SPOTLIGHT_CATEGORIES.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              className="category-pill-btn"
              onClick={() => handleCategoryPick(cat.slug)}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </section>

      {loading && (
        <div className="loading-panel" role="status" aria-live="polite">
          <img
            src="https://upload.wikimedia.org/wikipedia/commons/c/c7/Loading_2.gif"
            alt="Loading products..."
            className="loading-gif"
          />
          <p className="status-msg">Loading products from DummyJSON...</p>
        </div>
      )}

      {!loading && error && <p className="error-msg">{error}</p>}

      {!loading && !error && spotlightProducts.length > 0 && (
        <section className="home-section">
          <div className="section-head">
            <h2>Featured Picks</h2>
            <Link to="/browse" className="text-link">
              Browse all ({products.length}) →
            </Link>
          </div>

          <div className="spotlight-grid">
            {spotlightProducts.map((item) => (
              <article key={item.id} className="spotlight-card">
                <Link to={`/product/${item.id}`} className="spotlight-img-wrap">
                  <img
                    src={item.thumbnail}
                    alt={item.title}
                    className="spotlight-img"
                  />
                </Link>

                <div className="spotlight-body">
                  <span className="product-category">{item.category}</span>
                  <Link to={`/product/${item.id}`} className="spotlight-title">
                    {item.title}
                  </Link>
                  <p className="spotlight-desc">{item.description}</p>
                  <div className="spotlight-footer">
                    <span className="product-price">${item.price.toFixed(2)}</span>
                    <div className="product-actions">
                      <button
                        type="button"
                        className="primary-btn small-btn"
                        onClick={() => onAddToCart(item, 1)}
                      >
                        Add to Cart
                      </button>
                      <Link
                        to={`/product/${item.id}`}
                        className="secondary-btn small-btn"
                      >
                        Details
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {!loading && !error && gridProducts.length > 0 && (
        <section className="home-section">
          <div className="section-head">
            <h2>More From the Catalog</h2>
            <Link to="/browse" className="text-link">
              See full list →
            </Link>
          </div>

          <div className="product-grid">
            {gridProducts.map((item) => (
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
                  <Link
                    to={`/product/${item.id}`}
                    className="secondary-btn small-btn"
                  >
                    Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

export default Home;