
export const $ = (selector) => document.querySelector(selector);


export const escapeHtml = (str) =>
  String(str).replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])
  );

export const toggleLoader = (show) => $('#loader').classList.toggle('hidden', !show);

export function showError(message) {
  const el = $('#error');
  el.textContent = message;
  el.classList.remove('hidden');
}

export const clearError = () => $('#error').classList.add('hidden');

const productCard = (p) => `
  <article class="card" data-id="${p.id}">
    ${p.thumbnail ? `<img src="${escapeHtml(p.thumbnail)}" alt="${escapeHtml(p.title)}" loading="lazy">` : ''}
    <h3>${escapeHtml(p.title)}</h3>
    <p class="muted">${escapeHtml(p.category)}</p>
    <div class="card-footer">
      <strong>${p.formattedPrice}</strong>
      <button class="btn" data-action="add" data-id="${p.id}">დამატება</button>
    </div>
  </article>`;


export function renderProducts(products) {
  $('#products').innerHTML = products.length
    ? products.map(productCard).join('')
    : '<p class="muted">პროდუქტი ვერ მოიძებნა</p>';
}

export const productDetails = (p) => `
  ${p.thumbnail ? `<img src="${escapeHtml(p.thumbnail)}" alt="${escapeHtml(p.title)}">` : ''}
  <h2>${escapeHtml(p.title)}</h2>
  <p>${escapeHtml(p.description)}</p>
  <strong>${p.formattedPrice}</strong>
  <button class="btn" data-action="add" data-id="${p.id}">კალათაში დამატება</button>`;

export function cartHtml(cart) {
  if (!cart.items.length) return '<h2>კალათა</h2><p class="muted">კალათა ცარიელია</p>';

  const rows = cart.items
    .map(
      (i) => `
    <div class="cart-row">
      <span>${escapeHtml(i.product.title)}</span>
      <div class="qty">
        <button data-action="dec" data-id="${i.product.id}">−</button>
        <span>${i.quantity}</span>
        <button data-action="inc" data-id="${i.product.id}">+</button>
      </div>
      <strong>$${i.total.toFixed(2)}</strong>
      <button data-action="remove" data-id="${i.product.id}">🗑</button>
    </div>`
    )
    .join('');

  return `<h2>კალათა</h2>${rows}
    <p class="total">ჯამი: $${cart.total.toFixed(2)}</p>
    <button class="btn" data-action="checkout">გადახდა</button>`;
}

export function openModal(html) {
  $('#modal-body').innerHTML = html;
  $('#modal').classList.remove('hidden');
}

export const closeModal = () => $('#modal').classList.add('hidden');
export const isModalOpen = () => !$('#modal').classList.contains('hidden');

export const updateCartCount = (count) => ($('#cart-count').textContent = count);

let toastTimer;
export function showToast(message) {
  const el = $('#toast');
  el.textContent = message;
  el.classList.remove('hidden');
  
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 2000);
}

export function renderAuthLink(session) {
  const link = $('#auth-link');
  link.textContent = session ? `გასვლა (${session.firstName || session.username})` : 'შესვლა';
}
