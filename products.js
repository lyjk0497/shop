const express = require('express');
const router = express.Router();
const { all, get } = require('../database');

// GET /api/products — optional ?category=running&search=air
router.get('/', (req, res) => {
  let sql = "SELECT * FROM products WHERE 1=1";
  const params = [];

  // All filters use parameterized queries — safe from SQL injection
  if (req.query.category && req.query.category !== 'all') {
    sql += " AND category = ?";
    params.push(req.query.category);
  }

  if (req.query.search) {
    // LIKE with params — still parameterized, not concatenated
    sql += " AND (name LIKE ? OR brand LIKE ? OR description LIKE ?)";
    const term = `%${req.query.search.slice(0, 50)}%`; // cap length
    params.push(term, term, term);
  }

  if (req.query.featured === 'true') {
    sql += " AND is_featured = 1";
  }

  sql += " ORDER BY is_featured DESC, rating DESC";

  const products = all(sql, params);
  res.json(products);
});

// GET /api/products/:id
router.get('/:id', (req, res) => {
  const id = parseInt(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'معرف غير صالح' });

  const product = get("SELECT * FROM products WHERE id = ?", [id]);
  if (!product) return res.status(404).json({ error: 'المنتج غير موجود' });
  res.json(product);
});

module.exports = router;
