/* ==========================================================================
   Client-Side State & Cache Manager (localStorage)
   ========================================================================== */

const KEYS = {
  CART: 'novastore_cart_v1',
  PREFS: 'novastore_prefs_v1',
  PRODUCTS_CACHE: 'novastore_products_cache_v1',
};

const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

export const StorageManager = {
  // --- Cart Persistence ---
  getCart() {
    try {
      const raw = localStorage.getItem(KEYS.CART);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  },

  saveCart(cartItems) {
    localStorage.setItem(KEYS.CART, JSON.stringify(cartItems));
  },

  // --- User Filter/Sort Preferences ---
  getPreferences() {
    try {
      const raw = localStorage.getItem(KEYS.PREFS);
      return raw
        ? JSON.parse(raw)
        : { category: 'all', sortBy: 'featured', searchQuery: '' };
    } catch {
      return { category: 'all', sortBy: 'featured', searchQuery: '' };
    }
  },

  savePreferences(prefs) {
    localStorage.setItem(KEYS.PREFS, JSON.stringify(prefs));
  },

  // --- API Response Cache with TTL ---
  getCachedCatalog() {
    try {
      const raw = localStorage.getItem(KEYS.PRODUCTS_CACHE);
      if (!raw) return null;

      const parsed = JSON.parse(raw);
      const isExpired = Date.now() - parsed.timestamp > CACHE_TTL_MS;
      if (isExpired) return null;

      return parsed.data;
    } catch {
      return null;
    }
  },

  saveCachedCatalog(products, categories) {
    const payload = {
      timestamp: Date.now(),
      data: { products, categories },
    };
    localStorage.setItem(KEYS.PRODUCTS_CACHE, JSON.stringify(payload));
  },

  clearCatalogCache() {
    localStorage.removeItem(KEYS.PRODUCTS_CACHE);
  },
};
