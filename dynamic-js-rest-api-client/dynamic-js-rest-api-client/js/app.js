/* ==========================================================================
   Main Application Controller: State, Filtering, Sorting & Event Listeners
   ========================================================================== */

import { fetchAllProducts, fetchCategories } from './api.js';
import { StorageManager } from './storage.js';
import { UI } from './ui.js';

// Centralized Client State
const savedPrefs = StorageManager.getPreferences();
const state = {
  products: [],
  categories: [],
  cart: StorageManager.getCart(),
  category: savedPrefs.category,
  sortBy: savedPrefs.sortBy,
  searchQuery: savedPrefs.searchQuery,
};

// DOM References
const dom = {
  productGrid: document.getElementById('productGrid'),
  categoryTabs: document.getElementById('categoryTabs'),
  searchInput: document.getElementById('searchInput'),
  sortSelect: document.getElementById('sortSelect'),
  resultsCount: document.getElementById('resultsCount'),
  cacheStatus: document.getElementById('cacheStatus'),
  errorBanner: document.getElementById('errorBanner'),
  errorMessage: document.getElementById('errorMessage'),
  retryBtn: document.getElementById('retryBtn'),
  refreshBtn: document.getElementById('refreshBtn'),
  cartToggleBtn: document.getElementById('cartToggleBtn'),
  closeCartBtn: document.getElementById('closeCartBtn'),
  cartBackdrop: document.getElementById('cartBackdrop'),
  cartDrawer: document.getElementById('cartDrawer'),
  cartItemsContainer: document.getElementById('cartItemsContainer'),
  cartCountBadge: document.getElementById('cartCountBadge'),
  cartTotalAmount: document.getElementById('cartTotalAmount'),
  clearCartBtn: document.getElementById('clearCartBtn'),
  checkoutBtn: document.getElementById('checkoutBtn'),
  toast: document.getElementById('toast'),
};

// Initialize Controls from Saved Preferences
dom.searchInput.value = state.searchQuery;
dom.sortSelect.value = state.sortBy;

/**
 * Loads products & categories either from localStorage cache or live REST API.
 */
async function loadCatalog(forceRefresh = false) {
  UI.hideError(dom.errorBanner);
  UI.renderSkeletons(dom.productGrid, 8);

  if (!forceRefresh) {
    const cached = StorageManager.getCachedCatalog();
    if (cached) {
      state.products = cached.products;
      state.categories = cached.categories;
      dom.cacheStatus.textContent = 'Source: localStorage Cache';
      UI.renderCategories(dom.categoryTabs, state.categories, state.category);
      applyFiltersAndRender();
      return;
    }
  }

  try {
    dom.cacheStatus.textContent = 'Source: Fetching Live API...';
    const [products, categories] = await Promise.all([
      fetchAllProducts(),
      fetchCategories(),
    ]);

    state.products = products;
    state.categories = categories;
    StorageManager.saveCachedCatalog(products, categories);

    dom.cacheStatus.textContent = 'Source: Live REST API (Cached)';
    UI.renderCategories(dom.categoryTabs, state.categories, state.category);
    applyFiltersAndRender();
  } catch (err) {
    dom.productGrid.innerHTML = '';
    dom.resultsCount.textContent = '0 products displayed';
    dom.cacheStatus.textContent = 'Source: Offline / Error';
    UI.showError(dom.errorBanner, dom.errorMessage, err.message);
  }
}

/**
 * Filters by category + real-time search query, sorts results, and updates DOM.
 */
function applyFiltersAndRender() {
  const query = state.searchQuery.trim().toLowerCase();

  let filtered = state.products.filter((product) => {
    const matchesCategory =
      state.category === 'all' || product.category === state.category;
    const matchesSearch =
      !query ||
      product.title.toLowerCase().includes(query) ||
      product.description.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });

  // Sorting Logic
  filtered = [...filtered].sort((a, b) => {
    switch (state.sortBy) {
      case 'price-asc':
        return a.price - b.price;
      case 'price-desc':
        return b.price - a.price;
      case 'rating-desc':
        return (b.rating?.rate ?? 0) - (a.rating?.rate ?? 0);
      case 'title-asc':
        return a.title.localeCompare(b.title);
      default:
        return a.id - b.id;
    }
  });

  StorageManager.savePreferences({
    category: state.category,
    sortBy: state.sortBy,
    searchQuery: state.searchQuery,
  });

  dom.resultsCount.textContent = `Showing ${filtered.length} of ${state.products.length} products`;
  UI.renderProducts(dom.productGrid, filtered);
}

/**
 * Cart State Mutations
 */
function addToCart(productId) {
  const product = state.products.find((p) => p.id === productId);
  if (!product) return;

  const existing = state.cart.find((item) => item.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    state.cart.push({
      id: product.id,
      title: product.title,
      price: product.price,
      image: product.image,
      qty: 1,
    });
  }

  syncCartUI();
  UI.showToast(dom.toast, 'Added item to cart');
}

function updateCartQty(productId, delta) {
  const item = state.cart.find((i) => i.id === productId);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    state.cart = state.cart.filter((i) => i.id !== productId);
  }
  syncCartUI();
}

function removeFromCart(productId) {
  state.cart = state.cart.filter((i) => i.id !== productId);
  syncCartUI();
}

function syncCartUI() {
  StorageManager.saveCart(state.cart);
  UI.renderCart(state.cart, {
    container: dom.cartItemsContainer,
    countBadge: dom.cartCountBadge,
    totalAmount: dom.cartTotalAmount,
  });
}

function toggleCartDrawer(open) {
  dom.cartDrawer.classList.toggle('is-open', open);
  dom.cartBackdrop.classList.toggle('hidden', !open);
}

// Event Listeners
dom.searchInput.addEventListener('input', (e) => {
  state.searchQuery = e.target.value;
  applyFiltersAndRender();
});

dom.sortSelect.addEventListener('change', (e) => {
  state.sortBy = e.target.value;
  applyFiltersAndRender();
});

dom.categoryTabs.addEventListener('click', (e) => {
  const btn = e.target.closest('.tab-btn');
  if (!btn) return;

  state.category = btn.dataset.category;
  dom.categoryTabs
    .querySelectorAll('.tab-btn')
    .forEach((el) => el.classList.remove('is-active'));
  btn.classList.add('is-active');
  applyFiltersAndRender();
});

dom.productGrid.addEventListener('click', (e) => {
  const addBtn = e.target.closest('[data-add-id]');
  if (addBtn) {
    addToCart(Number(addBtn.dataset.addId));
  }
});

dom.cartItemsContainer.addEventListener('click', (e) => {
  const qtyBtn = e.target.closest('[data-qty-delta]');
  if (qtyBtn) {
    updateCartQty(Number(qtyBtn.dataset.itemId), Number(qtyBtn.dataset.qtyDelta));
    return;
  }

  const removeBtn = e.target.closest('[data-remove-id]');
  if (removeBtn) {
    removeFromCart(Number(removeBtn.dataset.removeId));
  }
});

dom.retryBtn.addEventListener('click', () => loadCatalog(true));
dom.refreshBtn.addEventListener('click', () => {
  StorageManager.clearCatalogCache();
  loadCatalog(true);
});

dom.cartToggleBtn.addEventListener('click', () => toggleCartDrawer(true));
dom.closeCartBtn.addEventListener('click', () => toggleCartDrawer(false));
dom.cartBackdrop.addEventListener('click', () => toggleCartDrawer(false));

dom.clearCartBtn.addEventListener('click', () => {
  state.cart = [];
  syncCartUI();
  UI.showToast(dom.toast, 'Cart cleared');
});

dom.checkoutBtn.addEventListener('click', () => {
  if (!state.cart.length) {
    UI.showToast(dom.toast, 'Your cart is empty!');
    return;
  }
  state.cart = [];
  syncCartUI();
  toggleCartDrawer(false);
  UI.showToast(dom.toast, 'Order placed successfully!');
});

// Boot Application
syncCartUI();
loadCatalog(false);
