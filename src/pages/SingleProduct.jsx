import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

function renderStars(score) {
  const rounded = Math.max(0, Math.min(5, Math.round(Number(score) || 0)));
  return '★'.repeat(rounded) + '☆'.repeat(5 - rounded);
}

function formatReviewDate(dateString) {
  if (!dateString) return 'N/A';
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return dateString;
  return parsed.toLocaleDateString('en-CA', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Displays full details for a single product fetched by route ID, including
 * gallery selection, full-size image dialog, quantity picker with stock bounds,
 * add-to-cart toast feedback, specifications tab, and scrollable reviews.
 */
function SingleProduct({ onAddToCart }) {
  const { id } = useParams();
  const imageDialogRef = useRef(null);

  const [product, setProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('specs');
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadProduct() {
      try {
        setLoading(true);
        setError('');
        setQuantity(1);
        setActiveTab('specs');

        const res = await fetch(`https://dummyjson.com/products/${id}`);
        if (!res.ok) {
          throw new Error('Product not found.');
        }

        const data = await res.json();
        setProduct(data);
        const mainImg =
          (Array.isArray(data.images) && data.images[0]) ||
          data.thumbnail ||
          '';
        setSelectedImage(mainImg);
      } catch (err) {
        setError(err.message || 'Could not load product details.');
      } finally {
        setLoading(false);
      }
    }

    loadProduct();
  }, [id]);

  useEffect(() => {
    const dialog = imageDialogRef.current;
    if (!dialog) return;

    if (imageModalOpen && !dialog.open) {
      dialog.showModal();
    } else if (!imageModalOpen && dialog.open) {
      dialog.close();
    }
  }, [imageModalOpen]);

  function handleAddToCart() {
    if (!product) return;
    onAddToCart(product, quantity);
  }

  const maxQuantity =
    product && Number(product.stock) > 0 ? Number(product.stock) : 99;

  const dims = product?.dimensions;
  const formattedDimensions = dims
    ? `${dims.width ?? '—'} × ${dims.height ?? '—'} × ${dims.depth ?? '—'} cm`
    : 'Not specified';

  const reviews = Array.isArray(product?.reviews) ? product.reviews : [];
  const tags = Array.isArray(product?.tags) ? product.tags : [];
  const gallery =
    Array.isArray(product?.images) && product.images.length > 0
      ? product.images
      : product?.thumbnail
      ? [product.thumbnail]
      : [];

  const inStock =
    Number(product?.stock) > 0 &&
    String(product?.availabilityStatus || '').toLowerCase() !== 'out of stock';

  return (
    <main className="page-container">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span>&gt;</span>
        {product ? <span>{product.title}</span> : <span>Product</span>}
      </nav>

      {loading && (
        <div className="loading-panel" role="status" aria-live="polite">
          <img
            src="https://upload.wikimedia.org/wikipedia/commons/c/c7/Loading_2.gif"
            alt="Loading product details..."
            className="loading-gif"
          />
          <p className="status-msg">Loading product details...</p>
        </div>
      )}

      {!loading && error && (
        <div className="empty-box">
          <p className="error-msg">{error}</p>
          <Link to="/browse" className="primary-btn">
            Back to Browse
          </Link>
        </div>
      )}

      {!loading && !error && product && (
        <>
          <div className="detail-layout">
            <div className="detail-gallery">
              <button
                type="button"
                className="main-img-trigger"
                onClick={() => setImageModalOpen(true)}
                title="Click to view full-size image"
              >
                <img
                  src={selectedImage}
                  alt={product.title}
                  className="detail-main-img"
                />
                <span className="img-zoom-hint">Click image for full size</span>
              </button>

              {gallery.length > 1 && (
                <div className="thumb-row">
                  {gallery.map((imgUrl, idx) => (
                    <button
                      key={`${imgUrl}-${idx}`}
                      type="button"
                      className={`thumb-btn ${
                        selectedImage === imgUrl ? 'active-thumb' : ''
                      }`}
                      onClick={() => setSelectedImage(imgUrl)}
                    >
                      <img
                        src={imgUrl}
                        alt={`${product.title} thumbnail ${idx + 1}`}
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="detail-info">
              <div className="detail-top-badges">
                <span className="stock-pill is-in-stock">
                  {inStock
                    ? product.availabilityStatus || `In Stock (${product.stock})`
                    : 'Out of Stock'}
                </span>
                {product.sku && (
                  <span className="sku-text">SKU: {product.sku}</span>
                )}
              </div>

              <h1>{product.title}</h1>

              <div className="detail-rating-row">
                <span className="star-glyphs">
                  {renderStars(product.rating)}
                </span>
                <span>{Number(product.rating).toFixed(1)} / 5</span>
              </div>

              <p className="detail-price">${Number(product.price).toFixed(2)}</p>

              <p className="detail-desc">{product.description}</p>

              {tags.length > 0 && (
                <div className="tags-row" aria-label="Product tags">
                  {tags.map((tag) => (
                    <span key={tag} className="tag-pill">
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              <div className="qty-row">
                <label htmlFor="qty-input">Quantity:</label>
                <input
                  id="qty-input"
                  type="number"
                  min="1"
                  max={maxQuantity}
                  value={quantity}
                  onChange={(e) => {
                    const raw = parseInt(e.target.value, 10);
                    if (Number.isNaN(raw)) {
                      setQuantity(1);
                      return;
                    }
                    const clamped = Math.max(1, Math.min(maxQuantity, raw));
                    setQuantity(clamped);
                  }}
                />
              </div>

              <div className="detail-actions">
                <button
                  type="button"
                  className="primary-btn"
                  onClick={handleAddToCart}
                >
                  + Add to Cart
                </button>
                <Link to="/cart" className="secondary-btn">
                  View Cart
                </Link>
              </div>
            </div>
          </div>

          <section className="info-tabs-section" aria-label="Product details">
            <div className="tab-bar" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'specs'}
                className={`tab-btn ${activeTab === 'specs' ? 'is-active-tab' : ''}`}
                onClick={() => setActiveTab('specs')}
              >
                Specifications
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'reviews'}
                className={`tab-btn ${
                  activeTab === 'reviews' ? 'is-active-tab' : ''
                }`}
                onClick={() => setActiveTab('reviews')}
              >
                Reviews ({reviews.length})
              </button>
            </div>

            {activeTab === 'specs' && (
              <div className="tab-panel">
                <dl className="specs-grid">
                  <div>
                    <dt>Weight</dt>
                    <dd>
                      {product.weight != null ? `${product.weight} kg` : 'N/A'}
                    </dd>
                  </div>
                  <div>
                    <dt>Dimensions</dt>
                    <dd>{formattedDimensions}</dd>
                  </div>
                  <div>
                    <dt>Warranty</dt>
                    <dd>{product.warrantyInformation || 'Standard warranty'}</dd>
                  </div>
                  <div>
                    <dt>Shipping Info</dt>
                    <dd>
                      {product.shippingInformation ||
                        'Ships within 2–3 business days'}
                    </dd>
                  </div>
                  <div>
                    <dt>Return Policy</dt>
                    <dd>{product.returnPolicy || '30-day return policy'}</dd>
                  </div>
                </dl>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="tab-panel">
                {reviews.length === 0 ? (
                  <p className="status-msg">No reviews available for this item.</p>
                ) : (
                  <ul className="reviews-scroll-list">
                    {reviews.map((rev, index) => (
                      <li key={index} className="review-card">
                        <div className="review-top">
                          <strong>{rev.reviewerName || 'Anonymous'}</strong>
                          <span className="review-date">
                            {formatReviewDate(rev.date)}
                          </span>
                        </div>
                        <div className="review-stars">
                          {renderStars(rev.rating)} ({rev.rating}/5)
                        </div>
                        <p className="review-comment">{rev.comment}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </section>

          <dialog
            ref={imageDialogRef}
            className="image-modal-dialog"
            onCancel={(e) => {
              e.preventDefault();
              setImageModalOpen(false);
            }}
          >
            <div className="about-header">
              <h2>{product.title}</h2>
              <button
                type="button"
                className="close-btn"
                onClick={() => setImageModalOpen(false)}
                aria-label="Close full-size image modal"
              >
                ✕
              </button>
            </div>
            <div className="modal-img-body">
              <img
                src={selectedImage}
                alt={product.title}
                className="fullsize-modal-img"
              />
            </div>
            <div className="about-footer">
              <button
                type="button"
                className="primary-btn"
                onClick={() => setImageModalOpen(false)}
              >
                Close
              </button>
            </div>
          </dialog>
        </>
      )}
    </main>
  );
}

export default SingleProduct;