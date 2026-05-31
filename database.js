const initSqlJs = require('sql.js');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'shoeshop.db');

let db = null;

async function initDB() {
  const SQL = await initSqlJs();

  // Load existing DB from file or create new
  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  // Create tables using parameterized DDL (safe — no user input here)
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT DEFAULT 'customer' CHECK(role IN ('customer','admin')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      failed_attempts INTEGER DEFAULT 0,
      locked_until DATETIME
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      brand TEXT NOT NULL,
      category TEXT NOT NULL,
      price REAL NOT NULL,
      original_price REAL,
      description TEXT,
      image_url TEXT,
      sizes TEXT,
      stock INTEGER DEFAULT 0,
      rating REAL DEFAULT 0,
      reviews_count INTEGER DEFAULT 0,
      is_featured INTEGER DEFAULT 0
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS cart (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      size TEXT NOT NULL,
      quantity INTEGER DEFAULT 1,
      added_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY(product_id) REFERENCES products(id) ON DELETE CASCADE
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      total REAL NOT NULL,
      status TEXT DEFAULT 'pending',
      items_json TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id)
    )
  `);

  // Seed admin user
  const admin = db.exec("SELECT id FROM users WHERE username = 'admin'");
  if (!admin[0] || admin[0].values.length === 0) {
    const hash = await bcrypt.hash('Admin@12345', 12);
    db.run(
      "INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)",
      ['admin', 'admin@shoeshop.com', hash, 'admin']
    );
  }

  // Seed sample products
  const prods = db.exec("SELECT id FROM products LIMIT 1");
  if (!prods[0] || prods[0].values.length === 0) {
    const products = [
      ['Air Max Pro', 'Nike', 'running', 149.99, 189.99, 'احذية رياضية خفيفة وعصرية للجري', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400', '40,41,42,43,44,45', 25, 4.8, 124, 1],
      ['Ultra Boost 22', 'Adidas', 'running', 179.99, 220.00, 'راحة استثنائية بتقنية Boost المتطورة', 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=400', '39,40,41,42,43,44', 18, 4.9, 89, 1],
      ['Classic Leather', 'Polo', 'casual', 89.99, null, 'حذاء كلاسيكي جلد طبيعي للمناسبات', 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400', '40,41,42,43,44,45,46', 30, 4.5, 67, 0],
      ['Speed Runner X', 'Puma', 'sport', 129.99, 159.99, 'حذاء رياضي سريع للمنافسات', 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=400', '40,41,42,43,44', 12, 4.7, 45, 1],
      ['Street Walker', 'Vans', 'casual', 74.99, null, 'الستايل العصري لشوارع المدينة', 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=400', '39,40,41,42,43,44,45', 40, 4.6, 201, 0],
      ['Formal Elite', 'Clarks', 'formal', 199.99, 249.99, 'أناقة رجالية للمناسبات الرسمية', 'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?w=400', '41,42,43,44,45', 15, 4.4, 38, 1],
      ['Hiker Pro 3000', 'Columbia', 'outdoor', 159.99, 190.00, 'احذية تسلق للمغامرين', 'https://images.unsplash.com/photo-1578116922645-3976907a7671?w=400', '40,41,42,43,44,45,46', 20, 4.7, 56, 0],
      ['Slide Comfort', 'Birkenstock', 'sandals', 59.99, null, 'صندل مريح للراحة اليومية', 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=400', '38,39,40,41,42,43', 50, 4.3, 112, 0],
    ];
    for (const p of products) {
      db.run(
        "INSERT INTO products (name,brand,category,price,original_price,description,image_url,sizes,stock,rating,reviews_count,is_featured) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)",
        p
      );
    }
  }

  saveDB();
  console.log('✅ Database initialized');
  return db;
}

function saveDB() {
  if (db) {
    const data = db.export();
    fs.writeFileSync(DB_PATH, Buffer.from(data));
  }
}

// Helper: run query with auto-save (only for write ops)
function run(sql, params = []) {
  db.run(sql, params);
  saveDB();
}

// Helper: get all rows as array of objects
function all(sql, params = []) {
  const result = db.exec(sql, params);
  if (!result[0]) return [];
  const { columns, values } = result[0];
  return values.map(row => Object.fromEntries(columns.map((c, i) => [c, row[i]])));
}

// Helper: get single row
function get(sql, params = []) {
  const rows = all(sql, params);
  return rows[0] || null;
}

module.exports = { initDB, run, all, get, saveDB };
