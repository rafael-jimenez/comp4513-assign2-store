import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

const SHIPPING_RATES = {
  Canada: { standard: 10, express: 25, priority: 35 },
  'United States': { standard: 15, express: 25, priority: 50 },
  International: { standard: 20, express: 30, priority: 50 },
};

function Cart({ cart, onUpdateQuantity, onRemoveItem, onCheckout }) {
  const [destination, setDestination] = useState('Canada');
  const [shippingMethod, setShippingMethod] = useState('standard');
  const [pendingDeleteItem, setPendingDeleteItem] = useState(null);

  const confirmDialogRef = useRef(null);

  useEffect(() => {
    const dialog = confirmDialogRef.current;
    if (!dialog) return;

    if (pendingDeleteItem && !dialog.open) {
      dialog.showModal();
    } else if (!pendingDeleteItem && dialog.open) {
      dialog.close();
    }
  }, [pendingDeleteItem]);

  const isEmpty = cart.length === 0;

  const merchandiseSubtotal = cart.reduce(
    (sum, item) => sum + Number(item.price) * Number(item.quantity),
    0
  );

  const qualifiesForFreeShipping = !isEmpty && merchandiseSubtotal > 500;

  let shippingCost = 0;
  if (!isEmpty) {
    if (qualifiesForFreeShipping) {
      shippingCost = 0;
    } else {
      const destRates = SHIPPING_RATES[destination] || SHIPPING_RATES.Canada;
      shippingCost = destRates[shippingMethod] ?? 10;
    }
  }

  const taxRate = !isEmpty && destination === 'Canada' ? 0.05 : 0;
  const taxAmount = merchandiseSubtotal * taxRate;
  const totalAmount = merchandiseSubtotal + shippingCost + taxAmount;

  function handleConfirmDelete() {
    if (!pendingDeleteItem) return;
    const idToRemove = pendingDeleteItem.id;
    setPendingDeleteItem(null);
    onRemoveItem(idToRemove);
  }

  return (
    <main className="page-container">
      <div className="page-top">
        <div>
          <h1>Shopping Cart</h1>
          <p className="results-count">
            {isEmpty
              ? '0 items in cart'
              : `${cart.reduce((acc, i) => acc + i.quantity, 0)} item(s) in cart`}
          </p>
        </div>
      </div>

      {isEmpty ? (
        <div className="empty-box">
          <p>Your shopping cart is currently empty.</p>
          <Link to="/browse" className="primary-btn">
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items">
            {cart.map((item) => {
              const lineSubtotal = Number(item.price) * Number(item.quantity);
              return (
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
                    <p className="product-meta">
                      Unit Price: ${Number(item.price).toFixed(2)}
                    </p>
                  </div>

                  <div className="cart-qty">
                    <button
                      type="button"
                      className="qty-btn"
                      aria-label={`Decrease quantity of ${item.title}`}
                      onClick={() =>
                        onUpdateQuantity(item.id, item.quantity - 1)
                      }
                    >
                      −
                    </button>
                    <span className="qty-value">{item.quantity}</span>
                    <button
                      type="button"
                      className="qty-btn"
                      aria-label={`Increase quantity of ${item.title}`}
                      onClick={() =>
                        onUpdateQuantity(item.id, item.quantity + 1)
                      }
                    >
                      +
                    </button>
                  </div>

                  <p className="cart-line-total">${lineSubtotal.toFixed(2)}</p>

                  <button
                    type="button"
                    className="remove-btn"
                    onClick={() => setPendingDeleteItem(item)}
                  >
                    Remove
                  </button>
                </div>
              );
            })}
          </div>

          <aside className="cart-summary">
            <h2>Order Summary</h2>

            <div className="filter-group">
              <label htmlFor="dest-select">Destination</label>
              <select
                id="dest-select"
                disabled={isEmpty}
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
              >
                <option value="Canada">Canada</option>
                <option value="United States">United States</option>
                <option value="International">International</option>
              </select>
            </div>

            <div className="filter-group">
              <label htmlFor="ship-select">Shipping Option</label>
              <select
                id="ship-select"
                disabled={isEmpty}
                value={shippingMethod}
                onChange={(e) => setShippingMethod(e.target.value)}
              >
                <option value="standard">Standard</option>
                <option value="express">Express</option>
                <option value="priority">Priority</option>
              </select>
            </div>

            {qualifiesForFreeShipping && (
              <p className="free-ship-note">
                Free shipping unlocked (merchandise over $500.00).
              </p>
            )}

            <div className="summary-lines">
              <div className="summary-row">
                <span>Merchandise</span>
                <span>${merchandiseSubtotal.toFixed(2)}</span>
              </div>
              <div className="summary-row">
                <span>Shipping</span>
                <span>
                  {qualifiesForFreeShipping
                    ? 'FREE ($0.00)'
                    : `$${shippingCost.toFixed(2)}`}
                </span>
              </div>
              <div className="summary-row">
                <span>
                  Tax {destination === 'Canada' ? '(5% Canada)' : '(0%)'}
                </span>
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
              disabled={isEmpty}
              onClick={onCheckout}
            >
              Checkout
            </button>
          </aside>
        </div>
      )}

      <dialog
        ref={confirmDialogRef}
        className="confirm-dialog"
        onCancel={(e) => {
          e.preventDefault();
          setPendingDeleteItem(null);
        }}
      >
        <div className="about-header">
          <h2>Remove Item</h2>
          <button
            type="button"
            className="close-btn"
            aria-label="Cancel removal"
            onClick={() => setPendingDeleteItem(null)}
          >
            ✕
          </button>
        </div>
        <div className="about-body">
          <p>
            Are you sure you want to remove{' '}
            <strong>{pendingDeleteItem?.title}</strong> from your shopping cart?
          </p>
        </div>
        <div className="about-footer modal-action-row">
          <button
            type="button"
            className="secondary-btn"
            onClick={() => setPendingDeleteItem(null)}
          >
            Keep Item
          </button>
          <button
            type="button"
            className="danger-btn"
            onClick={handleConfirmDelete}
          >
            Yes, Remove
          </button>
        </div>
      </dialog>
    </main>
  );
}

export default Cart;