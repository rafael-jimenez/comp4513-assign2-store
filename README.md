# COMP 4513 Assignment 2 – React Storefront

Single-page storefront built with React, Vite, and React Router for COMP 4513 Assignment 2. It pulls product data from the DummyJSON API and supports browsing, filtering, sorting, pagination, viewing product specs and reviews, and managing a shopping cart saved in `localStorage`.

- **Live Site (Netlify):** https://assignment-2-store.netlify.app
- **GitHub Repository:** https://github.com/rafael-jimenez/comp4513-assign2-store.git

## Features & Views

- **Header & Footer:** Shared across all views with navigation (`Home`, `Browse`, `About`, and `Cart` with live item count) and a link to the GitHub repository.
- **Home:** Displays a hero banner, quick category links, and featured products loaded from `https://dummyjson.com/products?limit=100` with a loading animation while fetching.
- **Browse:** Fetches up to 100 products, builds unique categories using a `Set`, and provides collapsible filter accordions for Name, Category, Rating, and Price. Filters stack together (`AND`), show active filter chips with a clear option, support sorting by Product Name (A–Z), Price, or Category, and paginate results.
- **Single Product:** Shows breadcrumb navigation, main/gallery product images with a full-size `<dialog>` viewer on click, SKU, stock status, rating stars, tags, quantity selector, add-to-cart toast notification, and tabbed Specifications and scrollable Reviews.
- **Shopping Cart:** Persists cart items in `localStorage`, disables shipping/checkout when empty, confirms item removal with a `<dialog>` modal, calculates shipping by destination (`Canada`, `United States`, `International`) and method (`Standard`, `Express`, `Priority`) with free shipping over `$500`, applies `5%` tax only for `Canada`, and shows a toast before returning to Home on checkout.
- **About Modal:** Opens in a `<dialog>` with project details, tech used, GitHub link, and source/assistance credits.

## Component Overview

- `src/App.jsx`: Main router, `localStorage` cart state and helpers, and toast notifications.
- `src/components/Header.jsx`: Top navigation bar and live cart badge.
- `src/components/Footer.jsx`: Footer links and GitHub repository link.
- `src/components/AboutModal.jsx`: `<dialog>` modal with assignment info, tech used, repo link, and source/AI credits.
- `src/pages/Home.jsx`: Landing view with hero section, category shortcuts, loading spinner/GIF, and featured items.
- `src/pages/Browse.jsx`: Catalog view with `Set`-based categories, filter accordions, active filters, sorting, and pagination.
- `src/pages/SingleProduct.jsx`: Product detail view with image modal, specs/reviews tabs, quantity input, and add-to-cart action.
- `src/pages/Cart.jsx`: Cart items, delete confirmation `<dialog>`, destination/shipping/tax calculator, and checkout flow.

## Sources & Credits

- Product data and images come from the DummyJSON Products API (`https://dummyjson.com/docs/products`).
- Layout structure, React state/filter/cart logic, and CSS styles were put together with help from Gemini and reviewed/adjusted by me for this assignment.

## Hosting & Build

- Hosted on Netlify at `https://assignment-2-store.netlify.app` using `npm run build` and publishing `dist`, with `public/_redirects` handling SPA route reloads.

## Author

- Rafael Jimenez