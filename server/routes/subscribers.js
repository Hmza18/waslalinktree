const express = require('express');
const crypto = require('crypto');
const { getDb } = require('../db');
const requireAuth = require('../middleware/auth');

const router = express.Router();

function tokenBytes() {
  return crypto.randomBytes(32).toString('hex');
}

// POST /api/subscribers/public/:username — email capture (public)
router.post('/public/:username', async (req, res) => {
  try {
    const db = getDb();
    const user = await db.get(
      'SELECT id, email_capture_enabled FROM users WHERE username = ?',
      [req.params.username]
    );
    if (!user) return res.status(404).json({ success: false, message: 'Profile not found.' });
    if (!user.email_capture_enabled) {
      return res.status(403).json({ success: false, message: 'Email capture is not enabled for this page.' });
    }

    const email = String(req.body?.email || '').trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ success: false, message: 'Valid email is required.' });
    }

    const verifyToken = tokenBytes();
    const existing = await db.get(
      'SELECT id, verified_at FROM email_subscribers WHERE user_id = ? AND lower(email) = lower(?)',
      [user.id, email]
    );

    if (existing?.verified_at) {
      return res.json({ success: true, data: { message: 'You are already subscribed.', already: true } });
    }

    try {
      if (existing) {
        await db.run('UPDATE email_subscribers SET verify_token = ? WHERE id = ?', [verifyToken, existing.id]);
      } else {
        await db.run(
          'INSERT INTO email_subscribers (user_id, email, verify_token) VALUES (?, ?, ?)',
          [user.id, email, verifyToken]
        );
      }
    } catch (e) {
      if (String(e.message || '').includes('UNIQUE')) {
        return res.json({ success: true, data: { message: 'Already pending confirmation.', pending: true } });
      }
      throw e;
    }

    const base = process.env.PUBLIC_APP_URL || 'http://localhost:5173';
    const verifyUrl = `${base}/subscribe/verify?t=${verifyToken}`;

    return res.status(201).json({
      success: true,
      data: {
        message: 'Check your inbox to confirm your subscription.',
        verifyUrl,
      },
    });
  } catch (err) {
    console.error('POST /subscribers/public error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
});

// GET /api/subscribers/verify?t= — double opt-in (public)
router.get('/verify', async (req, res) => {
  try {
    const db = getDb();
    const t = req.query.t;
    if (!t || typeof t !== 'string') {
      return res.status(400).send('Invalid token.');
    }
    const row = await db.get('SELECT * FROM email_subscribers WHERE verify_token = ?', [t]);
    if (!row) {
      return res.status(404).send('This confirmation link is invalid or expired.');
    }
    await db.run(
      'UPDATE email_subscribers SET verified_at = datetime(\'now\'), verify_token = NULL WHERE id = ?',
      [row.id]
    );
    return res.send(
      `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Subscribed</title></head><body style="font-family:system-ui;padding:2rem;text-align:center"><p>You are subscribed. You can close this tab.</p></body></html>`
    );
  } catch (err) {
    console.error('GET /subscribers/verify error:', err);
    return res.status(500).send('Server error');
  }
});

router.use(requireAuth);

router.get('/', async (req, res) => {
  try {
    const db = getDb();
    const rows = await db.all(
      `SELECT id, email, verified_at, created_at FROM email_subscribers
       WHERE user_id = ? ORDER BY created_at DESC`,
      [req.user.id]
    );
    return res.json({ success: true, data: { subscribers: rows } });
  } catch (err) {
    console.error('GET /subscribers error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
});

router.get('/export.csv', async (req, res) => {
  try {
    const db = getDb();
    const rows = await db.all(
      `SELECT email, verified_at, created_at FROM email_subscribers
       WHERE user_id = ? AND verified_at IS NOT NULL ORDER BY created_at DESC`,
      [req.user.id]
    );
    const header = 'email,verified_at,created_at\n';
    const body = rows
      .map((r) => `"${String(r.email).replace(/"/g, '""')}",${r.verified_at || ''},${r.created_at || ''}`)
      .join('\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="wasla-subscribers.csv"');
    return res.send(header + body);
  } catch (err) {
    console.error('GET /subscribers/export error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const db = getDb();
    const row = await db.get('SELECT * FROM email_subscribers WHERE id = ?', [req.params.id]);
    if (!row) return res.status(404).json({ success: false, message: 'Not found.' });
    if (row.user_id !== req.user.id) return res.status(403).json({ success: false, message: 'Forbidden.' });
    await db.run('DELETE FROM email_subscribers WHERE id = ?', [row.id]);
    return res.json({ success: true, data: { message: 'Removed.' } });
  } catch (err) {
    console.error('DELETE /subscribers/:id error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
});

module.exports = router;
