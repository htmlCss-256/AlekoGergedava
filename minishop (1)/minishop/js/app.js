
import { getProducts } from './api.js';
import { Product, Cart } from './models.js';
import { getSession, logout } from './auth.js';
import {
  $, toggleLoader, showError, clearError, renderProducts,
  productDetails, cartHtml, openModal, closeModal, isModalOpen,
  updateCartCount, showToast, renderAuthLink,
} from './ui.js';

let allProducts = [];
const cart = Cart.load();
// Tracks whether the modal currently displays the cart (so +/-/remove re-renders it)
let cartViewOpen = false;

function refreshCart() {
  updateCartCount(cart.count);
  if (cartViewOpen) {
    openModal(cartHtml(cart));
  }
}

function addToCart(id) {
  const product = allProducts.find((item) => item.id === id);
  if (!product) return;

  cart.add(product);
  refreshCart();
  showToast(`დაემატა: ${product.title}`);
}

function closeAnyModal() {
  cartViewOpen = false;
  closeModal();
}

// Event Delegation: one listener on #products handles both "Add" buttons and card clicks
$('#products').addEventListener('click', (event) => {
  const addButton = event.target.closest('[data-action="add"]');
  if (addButton) {
    // Stop here so clicking "Add" doesn't also open the product details modal
    addToCart(Number(addButton.dataset.id));
    return;
  }

  const card = event.target.closest('.card');
  if (!card) return;

  const product = allProducts.find((item) => item.id === Number(card.dataset.id));
  if (product) {
    cartViewOpen = false;
    openModal(productDetails(product));
  }
});

// Event Delegation: handles modal backdrop click and all action buttons inside the modal
$('#modal').addEventListener('click', (event) => {
  if (event.target.id === 'modal') {
    closeAnyModal();
    return;
  }

  const button = event.target.closest('[data-action]');
  if (!button) return;

  const id = Number(button.dataset.id);

  switch (button.dataset.action) {
    case 'close-modal':
      closeAnyModal();
      break;
    case 'add':
      addToCart(id);
      break;
    case 'inc':
      cart.changeQty(id, 1);
      refreshCart();
      break;
    case 'dec':
      cart.changeQty(id, -1);
      refreshCart();
      break;
    case 'remove':
      cart.remove(id);
      refreshCart();
      break;
    case 'checkout':
      cart.clear();
      refreshCart();
      showToast('შეკვეთა მიღებულია ✅');
      break;
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && isModalOpen()) {
    closeAnyModal();
  }
});

$('#cart-btn').addEventListener('click', () => {
  cartViewOpen = true;
  openModal(cartHtml(cart));
});

$('#search').addEventListener('input', (event) => {
  const query = event.target.value.trim().toLowerCase();
  const filtered = allProducts.filter((product) =>
    product.title.toLowerCase().includes(query)
  );
  renderProducts(filtered);
});

$('#auth-link').addEventListener('click', (event) => {
  if (getSession()) {
    event.preventDefault();
    logout();
    window.location.reload();
  }
});

async function init() {
  renderAuthLink(getSession());
  updateCartCount(cart.count);
  clearError();
  toggleLoader(true);

  try {
    const products = await getProducts();
    allProducts = products.map((item) => new Product(item));
    renderProducts(allProducts);
  } catch (error) {
    showError(`მონაცემების ჩატვირთვა ვერ მოხერხდა: ${error.message}`);
  } finally {
    // Always hide the loader whether the request succeeded or failed
    toggleLoader(false);
  }
}

init();
