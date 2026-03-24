const express = require('express');
const { getDb } = require('../db');
const requireAuth = require('../middleware/auth');
const { slugify, mapLinkRow } = require('../utils/linkUtils');

const router = express.Router();
router.use(requireAuth);

async function ensureUniqueSlug(db, userId, baseSlug, excludeId) {
  let s = baseSlug || 'link';
  let n = 0;
  for (;;) {
    const row = excludeId
      ? await db.get(
          'SELECT id FROM links WHERE user_id = ? AND lower(slug) = lower(?) AND id != ?',
          [userId, s, excludeId]
        )
      : await db.get('SELECT id FROM links WHERE user_id = ? AND lower(slug) = lower(?)', [userId, s]);
    if (!row) return s;
    n += 1;
    s = `${baseSlug || 'link'}-${n}`;
  }
}

function toInt01(v, fallback = 0) {
  if (v === undefined || v === null) return fallback;
  return v ? 1 : 0;
}

router.get('/', async (req, res) => {
  try {
    const db = getDb();
    const rows = await db.all(
      'SELECT * FROM links WHERE user_id = ? ORDER BY order_index ASC',
      [req.user.id]
    );
    return res.json({ success: true, data: { links: rows.map(mapLinkRow) } });
  } catch (err) {
    console.error('GET /links error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
});

router.post('/', async (req, res) => {
  try {
    const db = getDb();
    const {
      title,
      url,
      icon,
      emoji,
      section_label: sectionLabel,
      slug: slugIn,
      is_draft: isDraft,
      visible_from: visibleFrom,
      visible_until: visibleUntil,
      utm_source: utmSource,
      utm_medium: utmMedium,
      utm_campaign: utmCampaign,
      utm_term: utmTerm,
      utm_content: utmContent,
      is_featured: isFeatured,
    } = req.body;

    if (!title || !url) {
      return res.status(400).json({ success: false, message: 'title and url are required.' });
    }

    const iconVal = emoji || icon || '🔗';

    let slug = slugIn ? slugify(slugIn) : '';
    if (slug) {
      slug = await ensureUniqueSlug(db, req.user.id, slug, null);
    }

    const maxRow = await db.get(
      'SELECT MAX(order_index) AS max_idx FROM links WHERE user_id = ?',
      [req.user.id]
    );
    const nextIndex = maxRow && maxRow.max_idx !== null ? maxRow.max_idx + 1 : 0;

    const result = await db.run(
      `INSERT INTO links (
        user_id, title, url, icon, order_index, section_label,
        slug, is_draft, visible_from, visible_until,
        utm_source, utm_medium, utm_campaign, utm_term, utm_content, is_featured
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        title,
        url,
        iconVal,
        nextIndex,
        sectionLabel || null,
        slug || null,
        toInt01(isDraft),
        visibleFrom || null,
        visibleUntil || null,
        utmSource || null,
        utmMedium || null,
        utmCampaign || null,
        utmTerm || null,
        utmContent || null,
        toInt01(isFeatured),
      ]
    );

    const link = await db.get('SELECT * FROM links WHERE id = ?', [result.lastID]);
    return res.status(201).json({ success: true, data: { link: mapLinkRow(link) } });
  } catch (err) {
    console.error('POST /links error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
});

router.put('/reorder', async (req, res) => {
  try {
    const db = getDb();
    const { linkIds, links } = req.body;
    const orderedIds = Array.isArray(linkIds)
      ? linkIds
      : Array.isArray(links)
        ? links.map((item) => item.id)
        : null;
    if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
      return res.status(400).json({ success: false, message: 'linkIds must be a non-empty array.' });
    }

    for (const [orderIndex, id] of orderedIds.entries()) {
      const record = await db.get('SELECT user_id FROM links WHERE id = ?', [id]);
      if (!record) {
        return res.status(404).json({ success: false, message: `Link ${id} not found.` });
      }
      if (record.user_id !== req.user.id) {
        return res.status(403).json({ success: false, message: 'Forbidden.' });
      }
      await db.run('UPDATE links SET order_index = ? WHERE id = ?', [orderIndex, id]);
    }

    const updated = await db.all(
      'SELECT * FROM links WHERE user_id = ? ORDER BY order_index ASC',
      [req.user.id]
    );
    return res.json({ success: true, data: { links: updated.map(mapLinkRow) } });
  } catch (err) {
    console.error('PUT /links/reorder error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const db = getDb();
    const link = await db.get('SELECT * FROM links WHERE id = ?', [req.params.id]);
    if (!link) return res.status(404).json({ success: false, message: 'Link not found.' });
    if (link.user_id !== req.user.id) return res.status(403).json({ success: false, message: 'Forbidden.' });

    const {
      title,
      url,
      icon,
      emoji,
      section_label: sectionLabel,
      slug: slugIn,
      is_draft: isDraft,
      visible_from: visibleFrom,
      visible_until: visibleUntil,
      utm_source: utmSource,
      utm_medium: utmMedium,
      utm_campaign: utmCampaign,
      utm_term: utmTerm,
      utm_content: utmContent,
      is_featured: isFeatured,
    } = req.body;

    let nextSlug = link.slug;
    if (slugIn !== undefined) {
      if (slugIn === '' || slugIn === null) {
        nextSlug = null;
      } else {
        nextSlug = await ensureUniqueSlug(db, req.user.id, slugify(slugIn), link.id);
      }
    }

    const nextTitle = title !== undefined ? title : link.title;
    const nextUrl = url !== undefined ? url : link.url;
    const nextIcon = emoji !== undefined || icon !== undefined ? emoji || icon || link.icon : link.icon;
    const nextSection = sectionLabel !== undefined ? sectionLabel : link.section_label;

    await db.run(
      `UPDATE links SET
        title = ?, url = ?, icon = ?, section_label = ?,
        slug = ?, is_draft = ?, visible_from = ?, visible_until = ?,
        utm_source = ?, utm_medium = ?, utm_campaign = ?, utm_term = ?, utm_content = ?, is_featured = ?
      WHERE id = ?`,
      [
        nextTitle,
        nextUrl,
        nextIcon,
        nextSection,
        nextSlug,
        isDraft !== undefined ? toInt01(isDraft) : link.is_draft,
        visibleFrom !== undefined ? visibleFrom || null : link.visible_from,
        visibleUntil !== undefined ? visibleUntil || null : link.visible_until,
        utmSource !== undefined ? utmSource || null : link.utm_source,
        utmMedium !== undefined ? utmMedium || null : link.utm_medium,
        utmCampaign !== undefined ? utmCampaign || null : link.utm_campaign,
        utmTerm !== undefined ? utmTerm || null : link.utm_term,
        utmContent !== undefined ? utmContent || null : link.utm_content,
        isFeatured !== undefined ? toInt01(isFeatured) : link.is_featured,
        link.id,
      ]
    );

    const updated = await db.get('SELECT * FROM links WHERE id = ?', [link.id]);
    return res.json({ success: true, data: { link: mapLinkRow(updated) } });
  } catch (err) {
    console.error('PUT /links/:id error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const db = getDb();
    const link = await db.get('SELECT * FROM links WHERE id = ?', [req.params.id]);
    if (!link) return res.status(404).json({ success: false, message: 'Link not found.' });
    if (link.user_id !== req.user.id) return res.status(403).json({ success: false, message: 'Forbidden.' });

    await db.run('DELETE FROM links WHERE id = ?', [link.id]);
    return res.json({ success: true, data: { message: 'Link deleted.' } });
  } catch (err) {
    console.error('DELETE /links/:id error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
});

module.exports = router;
