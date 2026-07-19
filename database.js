const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

class AppDatabase {
  constructor(appDataPath) {
    this.dbPath = path.join(appDataPath, 'app-data.db');
    this.db = new Database(this.dbPath);
    this.db.pragma('journal_mode = WAL');
    this.initializeTables();
  }

  initializeTables() {
    // Inventory table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS inventory (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        category TEXT,
        price REAL NOT NULL,
        stock INTEGER NOT NULL,
        expiryDate TEXT,
        createdAt TEXT,
        updatedAt TEXT
      );
    `);

    // Sales history table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS sales (
        id TEXT PRIMARY KEY,
        cashier TEXT,
        items TEXT NOT NULL,
        total REAL NOT NULL,
        paymentMethod TEXT,
        createdAt TEXT
      );
    `);

    // Activity log table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS activity (
        id TEXT PRIMARY KEY,
        type TEXT,
        description TEXT,
        user TEXT,
        timestamp TEXT
      );
    `);

    // Users table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        role TEXT,
        email TEXT,
        createdAt TEXT
      );
    `);

    // Settings table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT
      );
    `);
  }

  // Inventory operations
  addInventoryItem(item) {
    const stmt = this.db.prepare(`
      INSERT INTO inventory (id, name, category, price, stock, expiryDate, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const now = new Date().toISOString();
    return stmt.run(
      item.id,
      item.name,
      item.category,
      item.price,
      item.stock,
      item.expiryDate || null,
      now,
      now
    );
  }

  updateInventoryItem(id, updates) {
    const stmt = this.db.prepare(`
      UPDATE inventory
      SET name = ?, category = ?, price = ?, stock = ?, expiryDate = ?, updatedAt = ?
      WHERE id = ?
    `);
    const now = new Date().toISOString();
    return stmt.run(
      updates.name,
      updates.category,
      updates.price,
      updates.stock,
      updates.expiryDate || null,
      now,
      id
    );
  }

  deleteInventoryItem(id) {
    const stmt = this.db.prepare('DELETE FROM inventory WHERE id = ?');
    return stmt.run(id);
  }

  getInventoryItem(id) {
    const stmt = this.db.prepare('SELECT * FROM inventory WHERE id = ?');
    return stmt.get(id);
  }

  getAllInventory() {
    const stmt = this.db.prepare('SELECT * FROM inventory ORDER BY name');
    return stmt.all();
  }

  // Sales operations
  addSale(sale) {
    const stmt = this.db.prepare(`
      INSERT INTO sales (id, cashier, items, total, paymentMethod, createdAt)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    return stmt.run(
      sale.id,
      sale.cashier,
      JSON.stringify(sale.items),
      sale.total,
      sale.paymentMethod,
      new Date().toISOString()
    );
  }

  getSalesHistory(limit = 100) {
    const stmt = this.db.prepare('SELECT * FROM sales ORDER BY createdAt DESC LIMIT ?');
    const results = stmt.all(limit);
    return results.map(r => ({ ...r, items: JSON.parse(r.items) }));
  }

  // Activity operations
  addActivity(activity) {
    const stmt = this.db.prepare(`
      INSERT INTO activity (id, type, description, user, timestamp)
      VALUES (?, ?, ?, ?, ?)
    `);
    return stmt.run(
      activity.id,
      activity.type,
      activity.description,
      activity.user,
      new Date().toISOString()
    );
  }

  getActivityLog(limit = 100) {
    const stmt = this.db.prepare('SELECT * FROM activity ORDER BY timestamp DESC LIMIT ?');
    return stmt.all(limit);
  }

  // Users operations
  addUser(user) {
    const stmt = this.db.prepare(`
      INSERT INTO users (id, name, role, email, createdAt)
      VALUES (?, ?, ?, ?, ?)
    `);
    return stmt.run(
      user.id,
      user.name,
      user.role,
      user.email || null,
      new Date().toISOString()
    );
  }

  updateUser(id, updates) {
    const stmt = this.db.prepare(`
      UPDATE users
      SET name = ?, role = ?, email = ?
      WHERE id = ?
    `);
    return stmt.run(updates.name, updates.role, updates.email || null, id);
  }

  getAllUsers() {
    const stmt = this.db.prepare('SELECT * FROM users ORDER BY name');
    return stmt.all();
  }

  // Settings operations
  setSetting(key, value) {
    const stmt = this.db.prepare(`
      INSERT OR REPLACE INTO settings (key, value)
      VALUES (?, ?)
    `);
    return stmt.run(key, typeof value === 'object' ? JSON.stringify(value) : value);
  }

  getSetting(key, defaultValue = null) {
    const stmt = this.db.prepare('SELECT value FROM settings WHERE key = ?');
    const result = stmt.get(key);
    if (!result) return defaultValue;
    
    try {
      return JSON.parse(result.value);
    } catch {
      return result.value;
    }
  }

  getAllSettings() {
    const stmt = this.db.prepare('SELECT * FROM settings');
    const results = stmt.all();
    const settings = {};
    results.forEach(r => {
      try {
        settings[r.key] = JSON.parse(r.value);
      } catch {
        settings[r.key] = r.value;
      }
    });
    return settings;
  }

  close() {
    this.db.close();
  }
}

module.exports = AppDatabase;
