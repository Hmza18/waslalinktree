const crypto = require('crypto');

function slugify(str) {
  const s = String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return s || 'link';
}

function isLinkVisible(link, now = Date.now()) {
  if (Number(link.is_draft) === 1) return false;
  if (link.visible_from) {
    const t = new Date(link.visible_from).getTime();
    if (!Number.isNaN(t) && t > now) return false;
  }
  if (link.visible_until) {
    const t = new Date(link.visible_until).getTime();
    if (!Number.isNaN(t) && t < now) return false;
  }
  return true;
}

function appendUtmToUrl(url, link) {
  if (!url || typeof url !== 'string') return url;
  try {
    const u = new URL(url);
    const pairs = [
      ['utm_source', link.utm_source],
      ['utm_medium', link.utm_medium],
      ['utm_campaign', link.utm_campaign],
      ['utm_term', link.utm_term],
      ['utm_content', link.utm_content],
    ];
    for (const [k, v] of pairs) {
      if (v) u.searchParams.set(k, String(v));
    }
    return u.toString();
  } catch {
    return url;
  }
}

function visitorHash(visitorId) {
  if (!visitorId) return null;
  return crypto.createHash('sha256').update(String(visitorId)).digest('hex').slice(0, 32);
}

function guessDevice(userAgent) {
  if (!userAgent) return 'unknown';
  const u = String(userAgent).toLowerCase();
  if (/tablet|ipad/.test(u)) return 'tablet';
  if (/mobile|iphone|android/.test(u)) return 'mobile';
  return 'desktop';
}

function mapLinkRow(row) {
  if (!row) return row;
  return {
    ...row,
    emoji: row.icon || row.emoji,
  };
}

module.exports = {
  slugify,
  isLinkVisible,
  appendUtmToUrl,
  visitorHash,
  guessDevice,
  mapLinkRow,
};
