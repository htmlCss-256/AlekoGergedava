
const BASE_URL = 'https://dummyjson.com';

async function request(url, options) {
  const response = await fetch(url, options);

  if (!response.ok) {
    let errorMessage = `სერვერის შეცდომა: ${response.status}`;
    // Try reading a detailed error message from the server's JSON body; ignore if body isn't JSON
    try {
      const errorBody = await response.json();
      if (errorBody.message) errorMessage = errorBody.message;
    } catch {}
    throw new Error(errorMessage);
  }

  return response.json();
}

export async function getProducts() {
  const data = await request(`${BASE_URL}/products?limit=10`);
  return Array.isArray(data.products) ? data.products : [];
}

export async function login(username, password) {
  return request(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password, expiresInMins: 30 }),
  });
}

export async function getMe(token) {
  return request(`${BASE_URL}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function getUserCarts(userId) {
  return request(`${BASE_URL}/carts/user/${userId}`);
}
