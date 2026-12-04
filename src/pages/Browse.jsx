import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

const ITEMS_PER_PAGE = 12;

/**
 * Converts a hyphenated category slug into a human-readable title.
 */
function formatCategoryLabel(slug) {
  return String(slug || '')
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

/**
 * Catalog browse view supporting Set-derived categories, additive accordion
 * filters (name, category, rating, max price), active filter chips, sorting,
 * pagination, and adding items to the cart.
 */
function Browse({ onAddToCart }) {
  const location = useLocation();
  const initialCategory = location.state?.selectedCategory || '';

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Accordion open/closed states
  const [openSections, setOpenSections] = useState({
    name: true,
    category: true,
    rating: false,
    price: false,
  });

  // Additive filter states
  const [nameFilter, setNameFilter] = useState('');
  const [selectedCategories, setSelectedCategories] = useState(
    initialCategory ? [initialCategory] : []
  );
  const [minRating, setMinRating] = useState(0);
  const [maxPrice, setMaxPrice] = useState('');

  // Sort & pagination states
  const [sortBy, setSortBy] = useState('name-asc');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    if (location.state?.selectedCategory) {
      setSelectedCategories([location.state.selectedCategory]);
      setCurrentPage(1);
    }
  }, [location.state]);

  useEffect(() => {
    async function loadProducts() {
      try {
        setLoading(true);
        setError('');

        const res = await fetch('https://dummyjson.com/products?limit=100');
        if (!res.ok) {
          throw new Error('Could not load products.');
        }

        const data = await res.json();
        setProducts(data.products || []);
      } catch (err) {
        setError(err.message || 'Something went wrong loading products.');
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, []);

  // Build unique categories from fetched data using a Set
  const categoryList = useMemo(() => {
    const uniqueSlugs = new Set();
    for (const item of products) {
      if (item.category) {
        uniqueSlugs.add(item.category);
      }
    }
    return Array.from(uniqueSlugs).sort((a, b) =>
      formatCategoryLabel(a).localeCompare(formatCategoryLabel(b))
    );
  }, [products]);

  function toggleAccordion(sectionKey) {
    setOpenSections((prev) => ({
      ...prev,
      [sectionKey]: !prev[sectionKey],
    }));
  }

  function handleToggleCategory(slug) {
    setSelectedCategories((prev) =>
      prev.includes(slug) ? prev.filter((c) => c !== slug) : [...prev, slug]
    );
    setCurrentPage(1);
  }

  function handleRatingPick(ratingValue) {
    setMinRating((prev) => (prev === ratingValue ? 0 : ratingValue));
    setCurrentPage(1);
  }

  function handleClearAll() {
    setNameFilter('');
    setSelectedCategories([]);
    setMinRating(0);
    setMaxPrice('');
    setCurrentPage(1);
  }

  const trimmedMaxPrice = String(maxPrice ?? '').trim();
  const numericMaxPrice = trimmedMaxPrice !== '' ? Number(trimmedMaxPrice) : null;
  const hasValidMaxPrice =
    numericMaxPrice !== null &&
    !Number.isNaN(numericMaxPrice) &&
    Number.isFinite(numericMaxPrice) &&
    numericMaxPrice >= 0;

  const filteredAndSorted = useMemo(() => {
    const query = nameFilter.trim().toLowerCase();

    return products
      .filter((item) => {
        if (query && !item.title.toLowerCase().includes(query)) {
          return false;
        }
        if (
          selectedCategories.length > 0 &&
          !selectedCategories.includes(item.category)
        ) {
          return false;
        }
        if (minRating > 0 && Number(item.rating) < minRating) {
          return false;
        }
        if (hasValidMaxPrice && Number(item.price) > numericMaxPrice) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'name-asc') {
          return a.title.localeCompare(b.title);
        }
        if (sortBy === 'price-asc') {
          return a.price - b.price;
        }
        if (sortBy === 'price-desc') {
          return b.price - a.price;
        }
        if (sortBy === 'category-asc') {
          const catCompare = formatCategoryLabel(a.category).localeCompare(
            formatCategoryLabel(b.category)
          );
          return catCompare !== 0 ? catCompare : a.title.localeCompare(b.title);
        }
        return 0;
      });
  }, [
    products,
    nameFilter,
    selectedCategories,
    minRating,
    hasValidMaxPrice,
    numericMaxPrice,
    sortBy,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredAndSorted.length / ITEMS_PER_PAGE)
  );
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const visibleProducts = filteredAndSorted.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  const hasActiveFilters =
    nameFilter.trim() !== '' ||
    selectedCategories.length > 0 ||
    minRating > 0 ||
    hasValidMaxPrice;

  return (
    <main className="page-container">
      <div className="page-top">
        <div>
          <h1>Browse Products</h1>
          <p className="results-count">
            {filteredAndSorted.length} matching item
            {filteredAndSorted.length === 1 ? '' : 's'}
          </p>
        </div>

        <div className="sort-control">
          <label htmlFor="sort-select">Sort by:</label>
          <select
            id="sort-select"
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="name-asc">Product Name (A–Z)</option>
            <option value="price-asc">Price (Low to High)</option>
            <option value="price-desc">Price (High to Low)</option>
            <option value="category-asc">Category (A–Z)</option>
          </select>
        </div>
      </div>

      {hasActiveFilters && (
        <div className="active-filter-bar">
          <span className="active-label">Active Filters:</span>

          {nameFilter.trim() !== '' && (
            <button
              type="button"
              className="filter-chip"
              onClick={() => {
                setNameFilter('');
                setCurrentPage(1);
              }}
            >
              Name: &ldquo;{nameFilter.trim()}&rdquo; ✕
            </button>
          )}

          {selectedCategories.map((slug) => (
            <button
              key={slug}
              type="button"
              className="filter-chip"
              onClick={() => handleToggleCategory(slug)}
            >
              Category: {formatCategoryLabel(slug)} ✕
            </button>
          ))}

          {minRating > 0 && (
            <button
              type="button"
              className="filter-chip"
              onClick={() => {
                setMinRating(0);
                setCurrentPage(1);
              }}
            >
              Rating: {minRating}★ &amp; up ✕
            </button>
          )}

          {hasValidMaxPrice && (
            <button
              type="button"
              className="filter-chip"
              onClick={() => {
                setMaxPrice('');
                setCurrentPage(1);
              }}
            >
              Max Price: ${numericMaxPrice.toFixed(2)} ✕
            </button>
          )}

          <button
            type="button"
            className="clear-all-btn"
            onClick={handleClearAll}
          >
            Clear All
          </button>
        </div>
      )}

      <div className="browse-layout">
        <aside className="filter-sidebar" aria-label="Product Filters">
          {/* 1. Name Accordion */}
          <div className="accordion-item">
            <button
              type="button"
              className="accordion-trigger"
              aria-expanded={openSections.name}
              onClick={() => toggleAccordion('name')}
            >
              <span>Name</span>
              <span>{openSections.name ? '−' : '+'}</span>
            </button>
            {openSections.name && (
              <div className="accordion-body">
                <label htmlFor="name-filter-input" className="sr-label">
                  Filter by product name
                </label>
                <input
                  id="name-filter-input"
                  type="text"
                  placeholder="Type product name..."
                  value={nameFilter}
                  onChange={(e) => {
                    setNameFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                />
              </div>
            )}
          </div>

          {/* 2. Category Accordion */}
          <div className="accordion-item">
            <button
              type="button"
              className="accordion-trigger"
              aria-expanded={openSections.category}
              onClick={() => toggleAccordion('category')}
            >
              <span>Category</span>
              <span>{openSections.category ? '−' : '+'}</span>
            </button>
            {openSections.category && (
              <div className="accordion-body category-checklist">
                {categoryList.map((slug) => {
                  const checked = selectedCategories.includes(slug);
                  return (
                    <label
                      key={slug}
                      className={`check-row ${checked ? 'is-selected' : ''}`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => handleToggleCategory(slug)}
                      />
                      <span>{formatCategoryLabel(slug)}</span>
                    </label>
                  );
                })}
              </div>
            )}
          </div>

          {/* 3. Rating Accordion */}
          <div className="accordion-item">
            <button
              type="button"
              className="accordion-trigger"
              aria-expanded={openSections.rating}
              onClick={() => toggleAccordion('rating')}
            >
              <span>Rating</span>
              <span>{openSections.rating ? '−' : '+'}</span>
            </button>
            {openSections.rating && (
              <div className="accordion-body rating-list">
                {[5, 4, 3, 2, 1].map((stars) => {
                  const active = minRating === stars;
                  return (
                    <button
                      key={stars}
                      type="button"
                      className={`rating-option ${active ? 'is-selected' : ''}`}
                      onClick={() => handleRatingPick(stars)}
                    >
                      <span className="star-glyphs">
                        {'★'.repeat(stars)}
                        {'☆'.repeat(5 - stars)}
                      </span>
                      <span>{stars}.0+</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* 4. Price Accordion */}
          <div className="accordion-item">
            <button
              type="button"
              className="accordion-trigger"
              aria-expanded={openSections.price}
              onClick={() => toggleAccordion('price')}
            >
              <span>Price</span>
              <span>{openSections.price ? '−' : '+'}</span>
            </button>
            {openSections.price && (
              <div className="accordion-body">
                <label htmlFor="max-price-input">Max Price ($ USD)</label>
                <input
                  id="max-price-input"
                  type="number"
                  min="0"
                  step="1"
                  placeholder="e.g. 100"
                  value={maxPrice}
                  onChange={(e) => {
                    setMaxPrice(e.target.value);
                    setCurrentPage(1);
                  }}
                />
              </div>
            )}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              className="secondary-btn full-btn"
              onClick={handleClearAll}
            >
              Clear All Filters
            </button>
          )}
        </aside>

        <section className="browse-results">
          {loading && (
            <div className="loading-panel" role="status" aria-live="polite">
              <img
                src="https://upload.wikimedia.org/wikipedia/commons/c/c7/Loading_2.gif"
                alt="Loading catalog..."
                className="loading-gif"
              />
              <p className="status-msg">Loading products...</p>
            </div>
          )}

          {!loading && error && <p className="error-msg">{error}</p>}

          {!loading && !error && filteredAndSorted.length === 0 && (
            <div className="empty-box">
              <p>No matching products found for your selected filters.</p>
              <button
                type="button"
                className="primary-btn"
                onClick={handleClearAll}
              >
                Reset All Filters
              </button>
            </div>
          )}

          {!loading && !error && visibleProducts.length > 0 && (
            <>
              <div className="product-grid">
                {visibleProducts.map((item) => (
                  <div key={item.id} className="product-card">
                    <Link to={`/product/${item.id}`} className="product-img-wrap">
                      <img
                        src={item.thumbnail}
                        alt={item.title}
                        className="product-img"
                      />
                    </Link>

                    <div className="product-info">
                      <span className="product-category">
                        {formatCategoryLabel(item.category)}
                      </span>
                      <Link to={`/product/${item.id}`} className="product-title">
                        {item.title}
                      </Link>
                      <p className="product-meta">
                        {'★'.repeat(Math.round(item.rating || 0))}
                        {'☆'.repeat(5 - Math.round(item.rating || 0))} (
                        {item.rating})
                      </p>
                      <p className="product-price">
                        ${Number(item.price).toFixed(2)}
                      </p>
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

              {totalPages > 1 && (
                <nav
                  className="pagination-bar"
                  aria-label="Catalog pagination"
                >
                  <button
                    type="button"
                    className="page-arrow-btn"
                    disabled={safePage <= 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  >
                    ← Prev
                  </button>

                  <div className="page-numbers">
                    {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                      (pageNum) => (
                        <button
                          key={pageNum}
                          type="button"
                          className={`page-num-btn ${
                            pageNum === safePage ? 'is-current-page' : ''
                          }`}
                          onClick={() => setCurrentPage(pageNum)}
                        >
                          {pageNum}
                        </button>
                      )
                    )}
                  </div>

                  <button
                    type="button"
                    className="page-arrow-btn"
                    disabled={safePage >= totalPages}
                    onClick={() =>
                      setCurrentPage((p) => Math.min(totalPages, p + 1))
                    }
                  >
                    Next →
                  </button>
                </nav>
              )}
            </>
          )}
        </section>
      </div>
    </main>
  );
}

export default Browse;