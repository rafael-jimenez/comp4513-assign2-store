import { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import AboutModal from './components/AboutModal';
import Home from './pages/Home';
import Browse from './pages/Browse';
import SingleProduct from './pages/SingleProduct';
import Cart from './pages/Cart';

const STORAGE_KEY = 'northbound_cart_v1';

function App() {
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [aboutOpen, setAboutOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage errors if private mode blocks localStorage
    }
  }, [cart]);

  function handleAddToCart(product, qtyToAdd = 1) {
    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.id === product.id);
      if (existing) {
        return prevCart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + qtyToAdd }
            : item
        );
      }

      return [
        ...prevCart,
        {
          id: product.id,
          title: product.title,
          price: product.price,
          thumbnail: product.thumbnail,
          quantity: qtyToAdd,
        },
      ];
    });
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
    setCart((prevCart) => prevCart.filter((item) => item.id !== productId));
  }

  function handleClearCart() {
    setCart([]);
  }

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <BrowserRouter>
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
                onClearCart={handleClearCart}
              />
            }
          />
        </Routes>

        <Footer />

        <AboutModal
          isOpen={aboutOpen}
          onClose={() => setAboutOpen(false)}
        />
      </div>
    </BrowserRouter>
  );
}

export default App;