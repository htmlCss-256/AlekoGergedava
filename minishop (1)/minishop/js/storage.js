export function saveData(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    // Catches errors if storage is full or disabled
    console.error('შენახვის შეცდომა:', error);
  }
}

export function loadData(key, fallback = null) {
  try {
    const savedText = localStorage.getItem(key);
    if (savedText === null) return fallback;
    return JSON.parse(savedText);
  } catch {
    // Return fallback if saved data is corrupted and cannot be parsed
    return fallback;
  }
}

export function removeData(key) {
  localStorage.removeItem(key);
}
