import { useState } from 'react';
import { Link } from 'react-router-dom';

function Cart({ cart, onUpdateQuantity, onRemoveItem, onClearCart }) {
  const [destination, setDestination] = useState('Canada');
  const [shippingMethod, setShippingMethod] = useState('standard');
  const [orderPlaced, setOrderPlaced] = useState(false);

  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  // Simple shipping cost calculation based on destination and speed
  let shippingCost = 0;
  if (cart.length > 0) {
    if (destination === 'Canada') {
      shippingCost = shippingMethod === 'express' ? 18 : 8;
    } else if (destination === 'United States') {
      shippingCost = shippingMethod === 'express' ? 25 : 14;
    } else {
      shippingCost = shippingMethod === 'express' ? 40 : 22;
    }
  }

  const taxAmount = subtotal * 0.05;
  const totalAmount = subtotal + shippingCost + taxAmount;

  function handleCheckout() {
    onClearCart();
    setOrderPlaced(true);
  }

  if (orderPlaced) {
    return (
      <main className="page-container">
        <div className="empty-box">
          <h1>Order Confirmed</h1>
          <p>Thanks for your order! Your cart has been cleared.</p>
          <Link to="/browse" className="primary-btn">
            Continue Shopping
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="page-container">
      <div className="page-top">
        <h1>Shopping Cart</h1>
      </div>

      {cart.length === 0 ? (
        <div className="empty-box">
          <p>Your shopping cart is empty.</p>
          <Link to="/browse" className="primary-btn">
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items">
            {cart.map((item) => (
              <div key={item.id} className="cart-row">
                <img
                  src={item.thumbnail}
                  alt={item.title}
                  className="cart-thumb"
                />

                <div className="cart-item-info">
                  <Link to={`/product/${item.id}`} className="product-title">
                    {item.title}
                  </Link>
                  <p className="product-price">${item.price.toFixed(2)} each</p>
                </div>

                <div className="cart-qty">
                  <button
                    type="button"
                    className="qty-btn"
                    onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                  >
                    -
                  </button>
                  <span>{item.quantity}</span>
                  <button
                    type="button"
                    className="qty-btn"
                    onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                  >
                    +
                  </button>
                </div>

                <p className="cart-line-total">
                  ${(item.price * item.quantity).toFixed(2)}
                </p>

                <button
                  type="button"
                  className="remove-btn"
                  onClick={() => onRemoveItem(item.id)}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          <aside className="cart-summary">
            <h2>Order Summary</h2>

            <div className="filter-group">
              <label htmlFor="dest-select">Destination</label>
              <select
                id="dest-select"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
              >
                <option value="Canada">Canada</option>
                <option value="United States">United States</option>
                <option value="International">International</option>
              </select>
            </div>

            <div className="filter-group">
              <label htmlFor="ship-select">Shipping Method</label>
              <select
                id="ship-select"
                value={shippingMethod}
                onChange={(e) => setShippingMethod(e.target.value)}
              >
                <option value="standard">Standard Shipping</option>
                <option value="express">Express Shipping</option>
              </select>
            </div>

            <div className="summary-lines">
              <div className="summary-row">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="summary-row">
                <span>Shipping</span>
                <span>${shippingCost.toFixed(2)}</span>
              </div>
              <div className="summary-row">
                <span>Tax (5%)</span>
                <span>${taxAmount.toFixed(2)}</span>
              </div>
              <div className="summary-row summary-total">
                <span>Total</span>
                <span>${totalAmount.toFixed(2)}</span>
              </div>
            </div>

            <button
              type="button"
              className="primary-btn full-btn"
              onClick={handleCheckout}
            >
              Checkout
            </button>
          </aside>
        </div>
      )}
    </main>
  );
}

export default Cart;