/* ==========================================================================
   DOM Rendering Helpers (Skeletons, Cards, Tabs, Cart Drawer, Error Banner)
   ========================================================================== */

function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

export const UI = {
  renderSkeletons(container, count = 8) {
    container.innerHTML = Array.from({ length: count })
      .map(
        () => `
        <article class="skeleton-card" aria-hidden="true">
          <div class="skeleton-box skeleton-img"></div>
          <div class="skeleton-box skeleton-line-sm"></div>
          <div class="skeleton-box skeleton-line-lg"></div>
          <div class="skeleton-box skeleton-line-md"></div>
        </article>
      `
      )
      .join('');
  },

  renderCategories(container, categories, activeCategory) {
    const allCategories = ['all', ...categories];
    container.innerHTML = allCategories
      .map((cat) => {
        const label = cat === 'all' ? 'All Products' : escapeHTML(cat);
        const isActive = cat === activeCategory ? 'is-active' : '';
        return `<button class="tab-btn ${isActive}" data-category="${escapeHTML(cat)}">${label}</button>`;
      })
      .join('');
  },

  renderProducts(container, products) {
    if (!products.length) {
      container.innerHTML = `
        <div class="empty-state">
          <h3>No matching products found</h3>
          <p>Try clearing your search filter or switching to another category tab.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = products
      .map(
        (item) => `
        <article class="product-card">
          <div class="product-card__media">
            <img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.title)}" loading="lazy" />
          </div>
          <div class="product-card__body">
            <span class="product-card__category">${escapeHTML(item.category)}</span>
            <h3 class="product-card__title" title="${escapeHTML(item.title)}">${escapeHTML(item.title)}</h3>
            <p class="product-card__desc">${escapeHTML(item.description)}</p>
            <div class="product-card__footer">
              <div>
                <div class="product-card__price">$${item.price.toFixed(2)}</div>
                <div class="product-card__rating">&#9733; ${item.rating?.rate ?? '4.5'} (${item.rating?.count ?? 0})</div>
              </div>
              <button class="btn btn--primary" data-add-id="${item.id}">+ Add</button>
            </div>
          </div>
        </article>
      `
      )
      .join('');
  },

  renderCart(cart, elements) {
    const { container, countBadge, totalAmount } = elements;
    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

    countBadge.textContent = String(totalQty);
    totalAmount.textContent = `$${totalPrice.toFixed(2)}`;

    if (!cart.length) {
      container.innerHTML = `<p style="color: var(--text-muted); text-align:center; margin-top:2rem;">Your cart is empty.</p>`;
      return;
    }

    container.innerHTML = cart
      .map(
        (item) => `
        <div class="cart-item">
          <img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.title)}" />
          <div class="cart-item__info">
            <div class="cart-item__title">${escapeHTML(item.title)}</div>
            <div style="font-size:0.82rem; color:var(--text-muted);">$${item.price.toFixed(2)} each</div>
            <div class="cart-item__controls">
              <button class="qty-btn" data-qty-delta="-1" data-item-id="${item.id}">-</button>
              <span>${item.qty}</span>
              <button class="qty-btn" data-qty-delta="1" data-item-id="${item.id}">+</button>
              <button class="btn btn--danger-outline" style="padding:2px 8px; font-size:0.75rem; margin-left:auto;" data-remove-id="${item.id}">Remove</button>
            </div>
          </div>
        </div>
      `
      )
      .join('');
  },

  showError(banner, msgEl, message) {
    msgEl.textContent = message;
    banner.classList.remove('hidden');
  },

  hideError(banner) {
    banner.classList.add('hidden');
  },

  showToast(toastEl, message) {
    toastEl.textContent = message;
    toastEl.classList.remove('hidden');
    clearTimeout(toastEl._timer);
    toastEl._timer = setTimeout(() => {
      toastEl.classList.add('hidden');
    }, 2400);
  },
};
