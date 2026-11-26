/* ==========================================================================
   RESTful API Client Service (ES6+ async/await + Timeout & Error Handling)
   ========================================================================== */

const API_BASE_URL = 'https://fakestoreapi.com';
const REQUEST_TIMEOUT_MS = 9000;

/**
 * Fetches JSON from an endpoint with AbortController timeout and HTTP status checks.
 */
async function fetchWithTimeout(url) {
  const controller = new AbortController();
  const timerId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: Failed to fetch resource`);
    }

    return await response.json();
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('Request timed out. Please check your internet connection.');
    }
    throw error;
  } finally {
    clearTimeout(timerId);
  }
}

/**
 * Fetches all store products from FakeStoreAPI.
 */
export async function fetchAllProducts() {
  return fetchWithTimeout(`${API_BASE_URL}/products`);
}

/**
 * Fetches all product categories from FakeStoreAPI.
 */
export async function fetchCategories() {
  return fetchWithTimeout(`${API_BASE_URL}/products/categories`);
}
