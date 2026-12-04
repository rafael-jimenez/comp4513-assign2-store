import { useEffect, useRef } from 'react';

function AboutModal({ isOpen, onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      className="about-dialog"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div className="about-header">
        <h2>About This Store</h2>
        <button
          type="button"
          className="close-btn"
          onClick={onClose}
          aria-label="Close About dialog"
        >
          ✕
        </button>
      </div>

      <div className="about-body">
        <p>
          This single-page storefront was built for COMP 4513 Assignment 2. It
          fetches product data from the DummyJSON Products API and lets users
          browse, filter, sort, inspect item specs and reviews, and manage a
          persistent shopping cart.
        </p>

        <h3>Technologies Used</h3>
        <ul>
          <li>React &amp; Vite</li>
          <li>React Router</li>
          <li>DummyJSON Products API</li>
          <li>Web Storage API (localStorage) &amp; HTML &lt;dialog&gt;</li>
        </ul>

        <h3>Author &amp; Source</h3>
        <p>
          <strong>Student:</strong> Rafael Jimenez
        </p>
        <p>
          <strong>GitHub Repository:</strong>{' '}
          <a
            href="https://github.com/rafael-jimenez/comp4513-assign2-store.git"
            target="_blank"
            rel="noreferrer"
          >
            github.com/rafael-jimenez/comp4513-assign2-store
          </a>
        </p>

        <h3>Credits &amp; AI Assistance</h3>
        <p>
          Layout structure, React component state logic, and CSS styling were
          developed with guidance and code assistance from Gemini. Product data
          and images are served by DummyJSON (
          <a
            href="https://dummyjson.com/docs/products"
            target="_blank"
            rel="noreferrer"
          >
            dummyjson.com/docs/products
          </a>
          ).
        </p>
      </div>

      <div className="about-footer">
        <button type="button" className="primary-btn" onClick={onClose}>
          Close
        </button>
      </div>
    </dialog>
  );
}

export default AboutModal;