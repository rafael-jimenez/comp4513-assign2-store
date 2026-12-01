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
    <dialog ref={dialogRef} className="about-dialog" onCancel={onClose}>
      <div className="about-header">
        <h2>About This Store</h2>
        <button type="button" className="close-btn" onClick={onClose}>
          ✕
        </button>
      </div>

      <div className="about-body">
        <p>
          This is my COMP 4513 Assignment 2 storefront built with React and Vite,
          pulling product data from the DummyJSON Products API.
        </p>

        <h3>Tech Used</h3>
        <ul>
          <li>React &amp; Vite</li>
          <li>React Router</li>
          <li>DummyJSON Products API</li>
        </ul>

        <p>
          <strong>Student:</strong> Rafael Jimenez
        </p>
        <p>
          <strong>GitHub Repo:</strong>{' '}
          <a
            href="https://github.com/rafael-jimenez/comp4513-assign2-store.git"
            target="_blank"
            rel="noreferrer"
          >
            View Source on GitHub
          </a>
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