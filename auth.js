const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const { get, run } = require('../database');
const { loginLimiter } = require('../security');

// ─── Input validation rules ───
const registerRules = [
  body('username')
    .trim()
    .isLength({ min: 3, max: 30 }).withMessage('الاسم بين 3 و 30 حرف')
    .matches(/^[a-zA-Z0-9_\u0600-\u06FF]+$/).withMessage('أحرف وأرقام فقط'),
  body('email')
    .trim()
    .isEmail().withMessage('بريد إلكتروني غير صالح')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 8 }).withMessage('كلمة المرور 8 أحرف على الأقل')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).withMessage('كلمة المرور يجب أن تحتوي حرف كبير وصغير ورقم'),
];

const loginRules = [
  body('email').trim().isEmail().normalizeEmail(),
  body('password').notEmpty(),
];

// ─── REGISTER ───
router.post('/register', registerRules, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: errors.array()[0].msg });
  }

  const { username, email, password } = req.body;

  // Check existing user (parameterized — safe from SQL injection)
  const existing = get("SELECT id FROM users WHERE email = ? OR username = ?", [email, username]);
  if (existing) {
    return res.status(409).json({ error: 'البريد الإلكتروني أو اسم المستخدم مستخدم مسبقاً' });
  }

  const hash = await bcrypt.hash(password, 12);
  run(
    "INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)",
    [username, email, hash]
  );

  res.status(201).json({ message: 'تم إنشاء الحساب بنجاح' });
});

// ─── LOGIN ───
router.post('/login', loginLimiter, loginRules, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    // Generic error — don't reveal which field failed (prevents user enumeration)
    return res.status(400).json({ error: 'بيانات غير صالحة' });
  }

  const { email, password } = req.body;

  // Always use parameterized query — NEVER string concat
  const user = get("SELECT * FROM users WHERE email = ?", [email]);

  // Check account lockout
  if (user?.locked_until && new Date(user.locked_until) > new Date()) {
    const remaining = Math.ceil((new Date(user.locked_until) - new Date()) / 60000);
    return res.status(429).json({ error: `الحساب مقفل. يرجى الانتظار ${remaining} دقيقة` });
  }

  // Constant-time comparison (prevents timing attacks)
  const passwordMatch = user ? await bcrypt.compare(password, user.password_hash) : await bcrypt.compare(password, '$2b$12$invalidhashpadding000000000000000');

  if (!user || !passwordMatch) {
    // Increment failed attempts
    if (user) {
      const attempts = (user.failed_attempts || 0) + 1;
      if (attempts >= 5) {
        const lockUntil = new Date(Date.now() + 15 * 60 * 1000).toISOString();
        run("UPDATE users SET failed_attempts = ?, locked_until = ? WHERE id = ?", [attempts, lockUntil, user.id]);
      } else {
        run("UPDATE users SET failed_attempts = ? WHERE id = ?", [attempts, user.id]);
      }
    }
    return res.status(401).json({ error: 'بيانات الدخول غير صحيحة' });
  }

  // Reset failed attempts on success
  run("UPDATE users SET failed_attempts = 0, locked_until = NULL WHERE id = ?", [user.id]);

  const token = jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

  // Set httpOnly cookie (XSS-proof) AND return token for React state
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  res.json({
    token,
    user: { id: user.id, username: user.username, email: user.email, role: user.role },
  });
});

// ─── LOGOUT ───
router.post('/logout', (_req, res) => {
  res.clearCookie('token');
  res.json({ message: 'تم تسجيل الخروج' });
});

module.exports = router;
