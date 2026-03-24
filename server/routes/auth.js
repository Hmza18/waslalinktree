const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getDb } = require('../db');

const router = express.Router();
const SECRET = process.env.JWT_SECRET || 'dev_secret_change_in_prod';
const USERNAME_REGEX = /^[a-z0-9_]{3,30}$/i;

function stripHash(user) {
  const { password_hash, ...safe } = user;
  return safe;
}

function signToken(user) {
  return jwt.sign({ id: user.id, username: user.username, email: user.email }, SECRET, {
    expiresIn: '7d',
  });
}

router.post('/signup', async (req, res) => {
  try {
    const db = getDb();
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ success: false, message: 'username, email, and password are all required.' });
    }
    if (!USERNAME_REGEX.test(username)) {
      return res.status(400).json({ success: false, message: 'Username must be 3–30 characters and contain only letters, numbers, or underscores.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    }

    const existingUsername = await db.get('SELECT id FROM users WHERE username = ?', [username]);
    if (existingUsername) {
      return res.status(400).json({ success: false, message: 'That username is already taken.' });
    }

    const existingEmail = await db.get('SELECT id FROM users WHERE email = ?', [email]);
    if (existingEmail) {
      return res.status(400).json({ success: false, message: 'An account with that email already exists.' });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const result = await db.run(
      "INSERT INTO users (username, email, password_hash, theme) VALUES (?, ?, ?, 'Sahara')",
      [username, email, password_hash]
    );

    const user = await db.get('SELECT * FROM users WHERE id = ?', [result.lastID]);
    const token = signToken(user);
    return res.status(201).json({ success: true, data: { token, user: stripHash(user) } });
  } catch (err) {
    console.error('POST /signup error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const db = getDb();
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'email and password are required.' });
    }

    const user = await db.get('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const token = signToken(user);
    return res.json({ success: true, data: { token, user: stripHash(user) } });
  } catch (err) {
    console.error('POST /login error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
});

module.exports = router;
