const express = require('express');
const { getDb } = require('../db');
const requireAuth = require('../middleware/auth');
const { visitorHash, guessDevice } = require('../utils/linkUtils');

const router = express.Router();

// GET /api/analytics/dashboard/summary — register before /:linkId
router.get('/dashboard/summary', requireAuth, async (req, res) => {
  try {
    const db = getDb();
    const range = req.query.range || '30d';
    const days = range === '7d' ? 7 : range === '90d' ? 90 : 30;
    const userId = req.user.id;

    const since = new Date();
    since.setDate(since.getDate() - days);
    const sinceIso = since.toISOString();

    const linkRows = await db.all('SELECT id FROM links WHERE user_id = ?', [userId]);
    const linkIds = linkRows.map((r) => r.id);
    if (linkIds.length === 0) {
      return res.json({
        success: true,
        data: {
          totalClicks: 0,
          uniqueVisitors: 0,
          byDay: [],
          topReferrers: [],
          byDevice: [],
        },
      });
    }

    const placeholders = linkIds.map(() => '?').join(',');
    const clicks = await db.all(
      `SELECT * FROM analytics WHERE link_id IN (${placeholders}) AND datetime(clicked_at) >= datetime(?)`,
      [...linkIds, sinceIso]
    );

    const totalClicks = clicks.length;
    const uniqueSet = new Set(clicks.map((c) => c.visitor_hash).filter(Boolean));
    const uniqueVisitors = uniqueSet.size;

    const byDayMap = {};
    for (const c of clicks) {
      const d = String(c.clicked_at || '').slice(0, 10);
      if (!d) continue;
      byDayMap[d] = (byDayMap[d] || 0) + 1;
    }
    const byDay = Object.entries(byDayMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, count]) => ({ date, count }));

    const refMap = {};
    for (const c of clicks) {
      const r = (c.referrer || '(direct / none)').slice(0, 120);
      refMap[r] = (refMap[r] || 0) + 1;
    }
    const topReferrers = Object.entries(refMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([referrer, count]) => ({ referrer, count }));

    const devMap = {};
    for (const c of clicks) {
      const d = c.device_guess || 'unknown';
      devMap[d] = (devMap[d] || 0) + 1;
    }
    const byDevice = Object.entries(devMap).map(([device, count]) => ({ device, count }));

    return res.json({
      success: true,
      data: {
        totalClicks,
        uniqueVisitors,
        byDay,
        topReferrers,
        byDevice,
        rangeDays: days,
      },
    });
  } catch (err) {
    console.error('GET /analytics/dashboard/summary error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
});

const COOKIE = 'wasla_vid';
const COOKIE_MAX_AGE = 365 * 24 * 60 * 60;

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

// POST /api/analytics/:linkId — track a link click (public, legacy direct links)
router.post('/:linkId', async (req, res) => {
  try {
    const db = getDb();
    const linkId = parseInt(req.params.linkId, 10);
    if (isNaN(linkId)) {
      return res.status(400).json({ success: false, message: 'Invalid link ID.' });
    }

    const link = await db.get('SELECT id FROM links WHERE id = ?', [linkId]);
    if (!link) {
      return res.status(404).json({ success: false, message: 'Link not found.' });
    }

    const visitorId = getOrSetVisitorId(req, res);
    const vHash = visitorHash(visitorId);
    const referrer = req.get('Referrer') || req.get('Referer') || '';
    const ua = req.get('User-Agent') || '';
    const device = guessDevice(ua);

    await db.run('UPDATE links SET click_count = click_count + 1 WHERE id = ?', [linkId]);
    await db.run(
      `INSERT INTO analytics (link_id, referrer, visitor_hash, user_agent, device_guess)
       VALUES (?, ?, ?, ?, ?)`,
      [linkId, referrer.slice(0, 2000), vHash, ua.slice(0, 500), device]
    );

    return res.status(200).json({ success: true });
  } catch (err) {
    console.error('POST /analytics/:linkId error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
});

module.exports = router;
