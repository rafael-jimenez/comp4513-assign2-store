import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

function Browse({ onAddToCart }) {
  const location = useLocation();
  const initialCategory = location.state?.selectedCategory || 'all';

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchText, setSearchText] = useState('');
  const [sortBy, setSortBy] = useState('title-asc');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (location.state?.selectedCategory) {
      setSelectedCategory(location.state.selectedCategory);
    }
  }, [location.state]);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        setError('');

        const [prodRes, catRes] = await Promise.all([
          fetch('https://dummyjson.com/products?limit=0'),
          fetch('https://dummyjson.com/products/categories'),
        ]);

        if (!prodRes.ok || !catRes.ok) {
          throw new Error('Could not load products or categories.');
        }

        const prodData = await prodRes.json();
        const catData = await catRes.json();

        setProducts(prodData.products || []);
        setCategories(catData || []);
      } catch (err) {
        setError(err.message || 'Something went wrong.');
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  function handleResetFilters() {
    setSelectedCategory('all');
    setSearchText('');
    setSortBy('title-asc');
  }

  const filteredProducts = products
    .filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) {
        return false;
      }
      if (searchText.trim() !== '') {
        const query = searchText.toLowerCase();
        const matchesTitle = item.title.toLowerCase().includes(query);
        const matchesBrand = (item.brand || '').toLowerCase().includes(query);
        return matchesTitle || matchesBrand;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'title-asc') return a.title.localeCompare(b.title);
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'rating-desc') return b.rating - a.rating;
      return 0;
    });

  const hasActiveFilters = selectedCategory !== 'all' || searchText.trim() !== '';

  return (
    <main className="page-container">
      <div className="page-top">
        <h1>Browse Products</h1>
        <p className="results-count">
          Showing {filteredProducts.length} items
        </p>
      </div>

      <div className="browse-layout">
        <aside className="filter-sidebar">
          <div className="filter-group">
            <label htmlFor="search-input">Search</label>
            <input
              id="search-input"
              type="text"
              placeholder="Search title or brand..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
          </div>

          <div className="filter-group">
            <label htmlFor="category-select">Category</label>
            <select
              id="category-select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.slug} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="sort-select">Sort By</label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="title-asc">Title (A - Z)</option>
              <option value="price-asc">Price (Low to High)</option>
              <option value="price-desc">Price (High to Low)</option>
              <option value="rating-desc">Rating (Highest)</option>
            </select>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              className="secondary-btn full-btn"
              onClick={handleResetFilters}
            >
              Clear All Filters
            </button>
          )}
        </aside>

        <section className="browse-results">
          {hasActiveFilters && (
            <div className="active-filters">
              {selectedCategory !== 'all' && (
                <button
                  type="button"
                  className="filter-chip"
                  onClick={() => setSelectedCategory('all')}
                >
                  Category: {selectedCategory} ✕
                </button>
              )}
              {searchText.trim() !== '' && (
                <button
                  type="button"
                  className="filter-chip"
                  onClick={() => setSearchText('')}
                >
                  Search: &ldquo;{searchText}&rdquo; ✕
                </button>
              )}
            </div>
          )}

          {loading && <p className="status-msg">Loading catalog...</p>}
          {error && <p className="error-msg">{error}</p>}

          {!loading && !error && filteredProducts.length === 0 && (
            <div className="empty-box">
              <p>No products match your current filters.</p>
              <button
                type="button"
                className="primary-btn"
                onClick={handleResetFilters}
              >
                Reset Filters
              </button>
            </div>
          )}

          {!loading && !error && filteredProducts.length > 0 && (
            <div className="product-grid">
              {filteredProducts.map((item) => (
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
                    <p className="product-meta">Rating: {item.rating} / 5</p>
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
          )}
        </section>
      </div>
    </main>
  );
}

export default Browse;