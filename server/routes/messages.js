const express = require('express');
const { getDb } = require('../db');
const requireAuth = require('../middleware/auth');

const router = express.Router();

function isEmailBlocked(email, blocklistRaw) {
  if (!blocklistRaw || !email) return false;
  const e = email.toLowerCase().trim();
  const lines = String(blocklistRaw)
    .split(/[\n,;]+/)
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return lines.some((line) => {
    if (line.startsWith('@')) return e.endsWith(line);
    return e === line || e.includes(line);
  });
}

async function fireWebhook(webhookUrl, payload) {
  if (!webhookUrl || typeof webhookUrl !== 'string') return;
  try {
    const u = new URL(webhookUrl);
    if (!['http:', 'https:'].includes(u.protocol)) return;
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), 8000);
    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'User-Agent': 'Wasla-Webhook/1.0' },
      body: JSON.stringify(payload),
      signal: ac.signal,
    });
    clearTimeout(timer);
  } catch (e) {
    console.warn('Webhook delivery failed:', e.message);
  }
}

router.post('/contact/:username', async (req, res) => {
  try {
    const db = getDb();
    const user = await db.get(
      'SELECT id, webhook_url, email_blocklist FROM users WHERE username = ?',
      [req.params.username]
    );
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    const { sender_name, sender_email, body } = req.body;
    if (!sender_name || !sender_email || !body) {
      return res.status(400).json({ success: false, message: 'sender_name, sender_email, and body are all required.' });
    }

    if (isEmailBlocked(sender_email, user.email_blocklist)) {
      return res.status(403).json({ success: false, message: 'Could not send message.' });
    }

    const result = await db.run(
      'INSERT INTO messages (user_id, sender_name, sender_email, body) VALUES (?, ?, ?, ?)',
      [user.id, sender_name, sender_email, body]
    );

    await fireWebhook(user.webhook_url, {
      event: 'message.received',
      message_id: result.lastID,
      sender_name,
      sender_email,
      body,
      received_at: new Date().toISOString(),
    });

    return res.status(201).json({ success: true, message: 'Message sent!' });
  } catch (err) {
    console.error('POST /messages/contact/:username error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
});

router.get('/unread-count', requireAuth, async (req, res) => {
  try {
    const db = getDb();
    const row = await db.get(
      'SELECT COUNT(*) as c FROM messages WHERE user_id = ? AND read_at IS NULL',
      [req.user.id]
    );
    return res.json({ success: true, data: { count: row?.c ?? 0 } });
  } catch (err) {
    console.error('GET /messages/unread-count error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
});

router.post('/mark-read', requireAuth, async (req, res) => {
  try {
    const db = getDb();
    await db.run(
      "UPDATE messages SET read_at = datetime('now') WHERE user_id = ? AND read_at IS NULL",
      [req.user.id]
    );
    return res.json({ success: true, data: { ok: true } });
  } catch (err) {
    console.error('POST /messages/mark-read error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
});

router.get('/', requireAuth, async (req, res) => {
  try {
    const db = getDb();
    const messages = await db.all(
      'SELECT * FROM messages WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    const unreadRow = await db.get(
      'SELECT COUNT(*) as c FROM messages WHERE user_id = ? AND read_at IS NULL',
      [req.user.id]
    );
    return res.json({
      success: true,
      data: { messages, unreadCount: unreadRow?.c ?? 0 },
    });
  } catch (err) {
    console.error('GET /messages error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
});

router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const db = getDb();
    const message = await db.get('SELECT * FROM messages WHERE id = ?', [req.params.id]);
    if (!message) return res.status(404).json({ success: false, message: 'Message not found.' });
    if (message.user_id !== req.user.id) return res.status(403).json({ success: false, message: 'Forbidden.' });

    await db.run('DELETE FROM messages WHERE id = ?', [message.id]);
    return res.json({ success: true, data: { message: 'Message deleted.' } });
  } catch (err) {
    console.error('DELETE /messages/:id error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
});

module.exports = router;
