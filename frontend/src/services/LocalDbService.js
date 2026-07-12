import * as SQLite from 'expo-sqlite';
import { hashPassword } from '../utils/hash';

let db;

export const initDatabase = async () => {
  try {
    db = await SQLite.openDatabaseAsync('mobile_pos.db');
    
    // Create Products table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        price REAL NOT NULL,
        stock INTEGER DEFAULT 0,
        category TEXT,
        image TEXT
      );
    `);

    // Create Customers table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS customers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        phone TEXT,
        address TEXT,
        email TEXT
      );
    `);

    // Create Invoices table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS invoices (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        customer_name TEXT,
        total_amount REAL NOT NULL,
        discount REAL DEFAULT 0,
        date TEXT NOT NULL,
        items TEXT NOT NULL, -- JSON string of items
        invoice_type TEXT DEFAULT 'Cash Bill'
      );
    `);

    // Migration to add invoice_type column if upgrading
    try {
      await db.execAsync(`ALTER TABLE invoices ADD COLUMN invoice_type TEXT DEFAULT 'Cash Bill';`);
    } catch (e) {
      // Column already exists, ignore
    }

    // Migration to add email column if upgrading
    try {
      await db.execAsync(`ALTER TABLE customers ADD COLUMN email TEXT;`);
    } catch (e) {
      // Column already exists, ignore
    }

    // Migration to add cashier column if upgrading
    try {
      await db.execAsync(`ALTER TABLE invoices ADD COLUMN cashier TEXT;`);
    } catch (e) {
      // Column already exists, ignore
    }

    // Migration to add barcode column if upgrading
    try {
      await db.execAsync(`ALTER TABLE products ADD COLUMN barcode TEXT;`);
    } catch (e) {
      // Column already exists, ignore
    }

    // Create Users table (login accounts)
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL
      );
    `);

    // Seed a default admin account on first run
    const existingUsers = await db.getAllAsync('SELECT COUNT(*) as count FROM users');
    if (existingUsers[0]?.count === 0) {
      const defaultHash = await hashPassword('admin123');
      await db.runAsync(
        'INSERT INTO users (username, password_hash) VALUES (?, ?)',
        ['admin', defaultHash]
      );
    }

    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Database initialization error:', error);
  }
};

// Generic function to execute queries
export const getDb = () => db;

// Product Operations
export const addProductLocal = async (name, price, stock, category = '', image = '', barcode = '') => {
  return await db.runAsync(
    'INSERT INTO products (name, price, stock, category, image, barcode) VALUES (?, ?, ?, ?, ?, ?)',
    [name, price, stock, category, image, barcode]
  );
};

export const getProductsLocal = async () => {
  return await db.getAllAsync('SELECT * FROM products');
};

export const getProductByBarcode = async (barcode) => {
  const matches = await db.getAllAsync('SELECT * FROM products WHERE barcode = ?', [barcode]);
  return matches.length > 0 ? matches[0] : null;
};

// Invoice Operations
export const addInvoiceLocal = async (customerName, totalAmount, discount, items, invoiceType = 'Cash Bill', cashier = '') => {
  const date = new Date().toISOString();
  const itemsJson = JSON.stringify(items);
  return await db.runAsync(
    'INSERT INTO invoices (customer_name, total_amount, discount, date, items, invoice_type, cashier) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [customerName, totalAmount, discount, date, itemsJson, invoiceType, cashier]
  );
};

export const getInvoicesByDateLocal = async (dateStr) => {
  // dateStr format: YYYY-MM-DD
  return await db.getAllAsync('SELECT * FROM invoices WHERE date LIKE ?', [`${dateStr}%`]);
};
