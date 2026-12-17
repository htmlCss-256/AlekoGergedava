
import { login, getMe, getUserCarts } from './api.js';
import { saveSession, getSession } from './auth.js';
import { User } from './models.js';
import { $ } from './ui.js';

if (getSession()) {
  window.location.replace('dashboard.html');
}

function showMessage(text) {
  const messageEl = $('#form-msg');
  messageEl.textContent = text;
  messageEl.classList.remove('hidden');
}

function setLoading(isLoading) {
  const button = $('#login-btn');
  button.disabled = isLoading;
  button.textContent = isLoading ? 'იტვირთება...' : 'შესვლა';
}

$('#login-form').addEventListener('submit', async (event) => {
  event.preventDefault();

  const username = $('#username').value.trim();
  const password = $('#password').value.trim();

  if (!username || !password) {
    showMessage('შეავსეთ ყველა ველი');
    return;
  }

  setLoading(true);
  try {
    // 3 dependent requests: each step needs data returned by the previous step
    const auth = await login(username, password);
    const token = auth.accessToken ?? auth.token;
    if (!token) {
      throw new Error('ავტორიზაციის ტოკენი ვერ მოიძებნა');
    }

    const me = await getMe(token);
    const carts = await getUserCarts(me.id);

    saveSession(new User({ ...me, token, cartsCount: carts.total }));
    window.location.href = 'dashboard.html';
  } catch (error) {
    showMessage(`შესვლა ვერ მოხერხდა: ${error.message}`);
  } finally {
    setLoading(false);
  }
});
