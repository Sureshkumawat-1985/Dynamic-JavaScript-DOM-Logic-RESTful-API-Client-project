# Dynamic JavaScript DOM Logic & RESTful API Client

A modular ES6+ web application that fetches live product data from **FakeStoreAPI**, supports real-time search, category filtering, sorting, `localStorage` state persistence, loading skeleton shimmers, and robust error recovery.

## Folder Structure

```text
dynamic-js-rest-api-client/
├── index.html          # Main semantic HTML layout, filter bar, product grid & cart drawer
├── css/
│   └── styles.css      # Responsive grid, shimmer skeleton loaders, error banners & drawer UI
├── js/
│   ├── api.js          # ES6+ async/await REST API client with AbortController timeout
│   ├── storage.js      # localStorage persistence (cart items, filter preferences & API TTL cache)
│   ├── ui.js           # Safe DOM rendering helpers (skeletons, product cards, tabs, cart, errors)
│   └── app.js          # Main state controller & event delegation
└── README.md           # Setup & architecture guide
```

## How to Run
Because `js/app.js` uses native ES6 Modules (`type="module"`), serve the folder over a local HTTP server (e.g. VS Code **Live Server**, `npx serve .`, or `python -m http.server 8000`) rather than opening via `file://`.
