import { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useNavigate } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import AboutModal from './components/AboutModal';
import Home from './pages/Home';
import Browse from './pages/Browse';
import SingleProduct from './pages/SingleProduct';
import Cart from './pages/Cart';

const STORAGE_KEY = 'comp4513_store_cart_v1';

/**
 * Manages shared application state including localStorage cart persistence,
 * About dialog visibility, toast notifications, and route views.
 */
function StorefrontApp() {
  const navigate = useNavigate();

  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [aboutOpen, setAboutOpen] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage write errors
    }
  }, [cart]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      setToast(null);
    }, 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  function showToast(message, type = 'info') {
    setToast({ id: Date.now(), message, type });
  }

  function handleAddToCart(product, qtyToAdd = 1) {
    const safeQty = Math.max(1, Number(qtyToAdd) || 1);

    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.id === product.id);
      if (existing) {
        return prevCart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + safeQty }
            : item
        );
      }

      return [
        ...prevCart,
        {
          id: product.id,
          title: product.title,
          price: Number(product.price) || 0,
          thumbnail: product.thumbnail || (product.images && product.images[0]) || '',
          quantity: safeQty,
        },
      ];
    });

    showToast(`Added ${safeQty} × ${product.title} to cart.`, 'success');
  }

  function handleUpdateQuantity(productId, newQty) {
    if (newQty <= 0) {
      handleRemoveItem(productId);
      return;
    }

    setCart((prevCart) =>
      prevCart.map((item) =>
        item.id === productId ? { ...item, quantity: newQty } : item
      )
    );
  }

  function handleRemoveItem(productId) {
    const target = cart.find((item) => item.id === productId);
    setCart((prevCart) => prevCart.filter((item) => item.id !== productId));
    showToast(
      target ? `Removed "${target.title}" from cart.` : 'Item removed from cart.',
      'removed'
    );
  }

  function handleCheckout() {
    setCart([]);
    navigate('/');
    setTimeout(() => {
      showToast('Order placed! Thanks for shopping.', 'success');
    }, 0);
  }

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="app-shell">
      <Header
        cartCount={totalCartItems}
        onOpenAbout={() => setAboutOpen(true)}
      />

      <Routes>
        <Route path="/" element={<Home onAddToCart={handleAddToCart} />} />
        <Route path="/browse" element={<Browse onAddToCart={handleAddToCart} />} />
        <Route
          path="/product/:id"
          element={<SingleProduct onAddToCart={handleAddToCart} />}
        />
        <Route
          path="/cart"
          element={
            <Cart
              cart={cart}
              onUpdateQuantity={handleUpdateQuantity}
              onRemoveItem={handleRemoveItem}
              onCheckout={handleCheckout}
            />
          }
        />
      </Routes>

      <Footer />

      <AboutModal
        isOpen={aboutOpen}
        onClose={() => setAboutOpen(false)}
      />

      {toast && (
        <div className={`toast-banner toast-${toast.type}`} role="status" aria-live="polite">
          <span>{toast.message}</span>
          <button
            type="button"
            className="toast-close"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * Root router wrapper for the storefront SPA.
 */
function App() {
  return (
    <BrowserRouter>
      <StorefrontApp />
    </BrowserRouter>
  );
}

export default App;