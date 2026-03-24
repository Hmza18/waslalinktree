const express = require('express');
const { getDb } = require('../db');
const {
  isLinkVisible,
  appendUtmToUrl,
  visitorHash,
  guessDevice,
} = require('../utils/linkUtils');

const router = express.Router();

const COOKIE = 'wasla_vid';
const COOKIE_MAX_AGE = 365 * 24 * 60 * 60; // 1 year

function parseCookie(req, name) {
  const raw = req.headers.cookie;
  if (!raw) return null;
  for (const p of raw.split(';')) {
    const i = p.indexOf('=');
    if (i === -1) continue;
    const k = p.slice(0, i).trim();
    if (k === name) return decodeURIComponent(p.slice(i + 1).trim());
  }
  return null;
}

function getOrSetVisitorId(req, res) {
  let vid = parseCookie(req, COOKIE);
  if (!vid) {
    vid = require('crypto').randomUUID();
    res.append(
      'Set-Cookie',
      `${COOKIE}=${encodeURIComponent(vid)}; Path=/; Max-Age=${COOKIE_MAX_AGE}; SameSite=Lax; HttpOnly`
    );
  }
  return vid;
}

// GET /api/go/:username/:slug — smart redirect + analytics (public)
router.get('/:username/:slug', async (req, res) => {
  try {
    const db = getDb();
    const { username, slug } = req.params;
    const user = await db.get('SELECT id, username FROM users WHERE username = ?', [username]);
    if (!user) {
      return res.status(404).send('Not found');
    }

    const link = await db.get(
      'SELECT * FROM links WHERE user_id = ? AND slug = ? COLLATE NOCASE',
      [user.id, slug]
    );
    if (!link || !isLinkVisible(link)) {
      return res.status(404).send('Link not found');
    }

    const visitorId = getOrSetVisitorId(req, res);
    const vHash = visitorHash(visitorId);
    const referrer = req.get('Referrer') || req.get('Referer') || '';
    const ua = req.get('User-Agent') || '';
    const device = guessDevice(ua);

    await db.run('UPDATE links SET click_count = click_count + 1 WHERE id = ?', [link.id]);
    await db.run(
      `INSERT INTO analytics (link_id, referrer, visitor_hash, user_agent, device_guess)
       VALUES (?, ?, ?, ?, ?)`,
      [link.id, referrer.slice(0, 2000), vHash, ua.slice(0, 500), device]
    );

    const dest = appendUtmToUrl(link.url, link);
    return res.redirect(302, dest);
  } catch (err) {
    console.error('GET /go error:', err);
    return res.status(500).send('Server error');
  }
});

module.exports = router;
