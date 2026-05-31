const express = require('express');
const router = express.Router();
const { all, get, run } = require('../database');
const { authenticate } = require('../security');

// All cart routes require auth
router.use(authenticate);

// GET cart items for user
router.get('/', (req, res) => {
  const items = all(`
    SELECT c.id, c.quantity, c.size, p.id as product_id, p.name, p.brand, p.price, p.image_url
    FROM cart c JOIN products p ON c.product_id = p.id
    WHERE c.user_id = ?
  `, [req.user.id]);
  res.json(items);
});

// POST add to cart
router.post('/', (req, res) => {
  const { product_id, size, quantity = 1 } = req.body;

  const pid = parseInt(product_id);
  const qty = Math.min(Math.max(parseInt(quantity) || 1, 1), 10);
  if (!Number.isInteger(pid) || !size) {
    return res.status(400).json({ error: 'بيانات غير صالحة' });
  }

  const product = get("SELECT id FROM products WHERE id = ?", [pid]);
  if (!product) return res.status(404).json({ error: 'المنتج غير موجود' });

  // Check if already in cart
  const existing = get("SELECT id, quantity FROM cart WHERE user_id = ? AND product_id = ? AND size = ?", [req.user.id, pid, size]);
  if (existing) {
    run("UPDATE cart SET quantity = ? WHERE id = ?", [Math.min(existing.quantity + qty, 10), existing.id]);
  } else {
    run("INSERT INTO cart (user_id, product_id, size, quantity) VALUES (?, ?, ?, ?)", [req.user.id, pid, size, qty]);
  }

  res.json({ message: 'تمت الإضافة إلى السلة' });
});

// DELETE remove from cart
router.delete('/:id', (req, res) => {
  const id = parseInt(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'معرف غير صالح' });

  run("DELETE FROM cart WHERE id = ? AND user_id = ?", [id, req.user.id]);
  res.json({ message: 'تمت الإزالة من السلة' });
});

module.exports = router;
