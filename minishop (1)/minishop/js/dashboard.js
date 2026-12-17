
import { requireAuth, getSession, logout } from './auth.js';
import { ProductStore, User } from './models.js';
import { $, escapeHtml } from './ui.js';

const store = new ProductStore();
// When null, the form creates a new product; when set to an ID, it updates that product
let editingId = null;

function renderProfile(user) {
  const avatarHtml = user.image
    ? `<img src="${escapeHtml(user.image)}" alt="avatar">`
    : '';

  $('#profile').innerHTML = `
    ${avatarHtml}
    <div>
      <h2>გამარჯობა, ${escapeHtml(user.fullName)}!</h2>
      <p class="muted">@${escapeHtml(user.username)} · ${escapeHtml(user.email)}</p>
      <p>API-დან მიღებული კალათები: <b>${user.cartsCount}</b></p>
    </div>`;
}

function renderTable() {
  const items = store.getAll();
  const tableBody = $('#table-body');

  if (items.length === 0) {
    tableBody.innerHTML = '<tr><td colspan="4" class="muted">სია ცარიელია</td></tr>';
    return;
  }

  tableBody.innerHTML = items
    .map(
      (item) => `
      <tr>
        <td>${escapeHtml(item.title)}</td>
        <td>$${Number(item.price).toFixed(2)}</td>
        <td>${escapeHtml(item.category)}</td>
        <td>
          <button class="btn" data-action="edit" data-id="${item.id}">რედაქტირება</button>
          <button class="btn btn-danger" data-action="delete" data-id="${item.id}">წაშლა</button>
        </td>
      </tr>`
    )
    .join('');
}

function showMessage(text) {
  const messageEl = $('#form-msg');
  messageEl.textContent = text;
  messageEl.classList.toggle('hidden', !text);
}

function resetForm() {
  editingId = null;
  $('#product-form').reset();
  $('#form-title').textContent = 'ახალი პროდუქტი';
  $('#submit-btn').textContent = 'დამატება';
  $('#cancel-btn').classList.add('hidden');
  showMessage('');
}

function handleSubmit(event) {
  event.preventDefault();

  const title = $('#p-title').value.trim();
  const price = Number($('#p-price').value);
  const category = $('#p-category').value.trim();

  if (!title || !category) {
    showMessage('შეავსეთ სახელი და კატეგორია');
    return;
  }

  if (!Number.isFinite(price) || price <= 0) {
    showMessage('ფასი უნდა იყოს 0-ზე მეტი რიცხვი');
    return;
  }

  const data = { title, price, category };
  if (editingId !== null) {
    store.update(editingId, data);
  } else {
    store.create(data);
  }

  resetForm();
  renderTable();
}

function startEdit(id) {
  const item = store.getById(id);
  if (!item) return;

  editingId = id;
  $('#p-title').value = item.title;
  $('#p-price').value = item.price;
  $('#p-category').value = item.category;
  $('#form-title').textContent = 'რედაქტირება';
  $('#submit-btn').textContent = 'განახლება';
  $('#cancel-btn').classList.remove('hidden');
  showMessage('');
}

function init() {
  if (!requireAuth()) return;

  // Reveal the page only after authentication succeeds (prevents flashing protected content)
  document.body.classList.remove('locked');
  renderProfile(new User(getSession()));
  renderTable();

  // Event Delegation: handles Edit and Delete buttons for dynamically rendered table rows
  $('#table-body').addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) return;

    const id = Number(button.dataset.id);
    if (button.dataset.action === 'edit') {
      startEdit(id);
    } else if (button.dataset.action === 'delete') {
      store.delete(id);
      // Reset the form if the user deleted the product they were currently editing
      if (editingId === id) resetForm();
      renderTable();
    }
  });

  $('#product-form').addEventListener('submit', handleSubmit);
  $('#cancel-btn').addEventListener('click', resetForm);
  $('#logout-btn').addEventListener('click', () => {
    logout();
    window.location.replace('login.html');
  });
}

init();
