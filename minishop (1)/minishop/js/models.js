// ES6 კლასები (OOP)
import { saveData, loadData } from './storage.js';

export class Product {
  constructor({ id, title, price, category, thumbnail = '', description = '' }) {
    this.id = id;
    this.title = title;
    this.price = Number(price) || 0;
    this.category = category;
    this.thumbnail = thumbnail;
    this.description = description;
  }

  get formattedPrice() {
    return `$${this.price.toFixed(2)}`;
  }
}

export class CartItem {
  constructor(product, quantity = 1) {
    this.product = product;
    this.quantity = quantity;
  }

  get total() {
    return this.product.price * this.quantity;
  }
}

export class Cart {
  constructor(items = []) {
    this.items = items;
  }

  add(product) {
    const existing = this.items.find((item) => item.product.id === product.id);
    if (existing) {
      existing.quantity++;
    } else {
      this.items.push(new CartItem(product, 1));
    }
    this.save();
  }

  changeQty(id, delta) {
    const item = this.items.find((entry) => entry.product.id === id);
    if (!item) return;

    item.quantity += delta;
    // Remove item automatically when quantity reaches 0 or less
    if (item.quantity <= 0) {
      this.remove(id);
      return;
    }
    this.save();
  }

  remove(id) {
    this.items = this.items.filter((item) => item.product.id !== id);
    this.save();
  }

  clear() {
    this.items = [];
    this.save();
  }

  get total() {
    return this.items.reduce((sum, item) => sum + item.total, 0);
  }

  get count() {
    return this.items.reduce((sum, item) => sum + item.quantity, 0);
  }

  save() {
    saveData('cart', this.items);
  }

  static load() {
    const raw = loadData('cart', []);
    if (!Array.isArray(raw)) return new Cart();

   
    const items = raw
      .filter((entry) => entry && entry.product)
      .map(
        (entry) =>
          new CartItem(new Product(entry.product), Math.max(1, Number(entry.quantity) || 1))
      );

    return new Cart(items);
  }
}

export class User {
  constructor({ id, username, firstName = '', lastName = '', email = '', image = '', token, cartsCount = 0 }) {
    this.id = id;
    this.username = username;
    this.firstName = firstName;
    this.lastName = lastName;
    this.email = email;
    this.image = image;
    this.token = token;
    this.cartsCount = cartsCount;
  }

  get fullName() {
    return `${this.firstName} ${this.lastName}`.trim();
  }
}

// CRUD + automatic LocalStorage sync
export class ProductStore {
  constructor(key = 'myProducts') {
    this.key = key;
    const saved = loadData(key, []);
    this.items = Array.isArray(saved) ? saved : [];
  }

  save() {
    saveData(this.key, this.items);
  }

  create({ title, price, category }) {
    // Ensure a unique numeric ID even if create() is called multiple times in the same millisecond
    const maxId = this.items.reduce((max, entry) => Math.max(max, Number(entry.id) || 0), 0);
    const item = { id: Math.max(Date.now(), maxId + 1), title, price: Number(price), category };
    this.items.push(item);
    this.save();
    return item;
  }

  getAll() {
    return this.items;
  }

  getById(id) {
    return this.items.find((item) => item.id === id);
  }

  update(id, data) {
    this.items = this.items.map((item) =>
      item.id === id ? { ...item, ...data, price: Number(data.price) } : item
    );
    this.save();
  }

  delete(id) {
    this.items = this.items.filter((item) => item.id !== id);
    this.save();
  }
}
