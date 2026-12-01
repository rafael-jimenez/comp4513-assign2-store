import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

function SingleProduct({ onAddToCart }) {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [addedNotice, setAddedNotice] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadProduct() {
      try {
        setLoading(true);
        setError('');
        setAddedNotice(false);
        setQuantity(1);

        const res = await fetch(`https://dummyjson.com/products/${id}`);
        if (!res.ok) {
          throw new Error('Product not found.');
        }

        const data = await res.json();
        setProduct(data);
        setSelectedImage(data.thumbnail || (data.images && data.images[0]) || '');
      } catch (err) {
        setError(err.message || 'Could not load product details.');
      } finally {
        setLoading(false);
      }
    }

    loadProduct();
  }, [id]);

  function handleAdd() {
    if (!product) return;
    onAddToCart(product, quantity);
    setAddedNotice(true);
  }

  return (
    <main className="page-container">
      <div className="breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to="/browse">Browse</Link>
        {product && (
          <>
            <span>/</span>
            <span>{product.title}</span>
          </>
        )}
      </div>

      {loading && <p className="status-msg">Loading product...</p>}
      {error && (
        <div className="empty-box">
          <p className="error-msg">{error}</p>
          <Link to="/browse" className="primary-btn">
            Back to Browse
          </Link>
        </div>
      )}

      {!loading && !error && product && (
        <div className="detail-layout">
          <div className="detail-gallery">
            <div className="main-img-box">
              <img
                src={selectedImage}
                alt={product.title}
                className="detail-main-img"
              />
            </div>

            {product.images && product.images.length > 1 && (
              <div className="thumb-row">
                {product.images.map((imgUrl, index) => (
                  <button
                    key={index}
                    type="button"
                    className={`thumb-btn ${selectedImage === imgUrl ? 'active-thumb' : ''}`}
                    onClick={() => setSelectedImage(imgUrl)}
                  >
                    <img src={imgUrl} alt={`${product.title} view ${index + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="detail-info">
            <span className="product-category">{product.category}</span>
            <h1>{product.title}</h1>
            {product.brand && <p className="detail-brand">Brand: {product.brand}</p>}

            <p className="detail-price">${product.price.toFixed(2)}</p>
            <p className="detail-meta">
              Rating: {product.rating} / 5 &bull; Stock: {product.stock} available
            </p>

            <p className="detail-desc">{product.description}</p>

            <div className="qty-row">
              <label htmlFor="qty-input">Quantity:</label>
              <input
                id="qty-input"
                type="number"
                min="1"
                max={product.stock > 0 ? product.stock : 99}
                value={quantity}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10);
                  setQuantity(Number.isNaN(val) || val < 1 ? 1 : val);
                }}
              />
            </div>

            <div className="detail-actions">
              <button
                type="button"
                className="primary-btn"
                onClick={handleAdd}
              >
                Add to Cart
              </button>
              <Link to="/cart" className="secondary-btn">
                View Cart
              </Link>
            </div>

            {addedNotice && (
              <p className="added-msg">
                Added {quantity} &times; {product.title} to your cart.
              </p>
            )}
          </div>
        </div>
      )}
    </main>
  );
}

export default SingleProduct;