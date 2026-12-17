
import { saveData, loadData, removeData } from './storage.js';

const SESSION_KEY = 'session';

export function saveSession(user) {
  saveData(SESSION_KEY, user);
}

export function getSession() {
  const session = loadData(SESSION_KEY);
  // Treat empty or malformed objects in localStorage as logged out
  if (!session || typeof session !== 'object' || !session.username) {
    return null;
  }
  return session;
}

export function logout() {
  removeData(SESSION_KEY);
}

export function requireAuth() {
  if (!getSession()) {
    // replace() prevents going back to the protected page with the browser Back button
    window.location.replace('login.html');
    return false;
  }
  return true;
}
