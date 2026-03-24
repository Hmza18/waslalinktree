const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getDb } = require('../db');
const requireAuth = require('../middleware/auth');
const { isLinkVisible, mapLinkRow } = require('../utils/linkUtils');

const router = express.Router();
const USERNAME_REGEX = /^[a-z0-9_]{3,30}$/i;
const SECRET = process.env.JWT_SECRET || 'dev_secret_change_in_prod';

async function getLinks(db, userId) {
  return db.all('SELECT * FROM links WHERE user_id = ? ORDER BY order_index ASC', [userId]);
}

async function getProjects(db, userId) {
  const rows = await db.all('SELECT * FROM projects WHERE user_id = ?', [userId]);
  return rows.map((p) => ({ ...p, tags: JSON.parse(p.tags || '[]') }));
}

function stripSensitive(user) {
  const {
    password_hash,
    email,
    page_password_hash,
    webhook_url,
    ...safe
  } = user;
  return safe;
}

function stripHash(user) {
  const { password_hash, page_password_hash, ...safe } = user;
  return safe;
}

function publicUserPayload(user, { locked }) {
  const base = stripSensitive(user);
  if (locked) {
    return {
      username: base.username,
      name: base.name,
      avatar_url: base.avatar_url,
      theme: base.theme,
      locked: true,
    };
  }
  return { ...base, locked: false };
}

function verifyPageUnlock(token, userId) {
  try {
    const p = jwt.verify(token, SECRET);
    return p.typ === 'page' && p.uid === userId;
  } catch {
    return false;
  }
}

function sortLinksForPublic(links) {
  const visible = links.filter((l) => isLinkVisible(l));
  return visible
    .map(mapLinkRow)
    .sort((a, b) => {
      const fa = Number(a.is_featured) || 0;
      const fb = Number(b.is_featured) || 0;
      if (fb !== fa) return fb - fa;
      return (a.order_index || 0) - (b.order_index || 0);
    });
}

router.get('/', requireAuth, async (req, res) => {
  try {
    const db = getDb();
    const user = await db.get('SELECT * FROM users WHERE id = ?', [req.user.id]);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    const links = (await getLinks(db, user.id)).map(mapLinkRow);
    const projects = await getProjects(db, user.id);
    return res.json({ success: true, data: { user: stripHash(user), links, projects } });
  } catch (err) {
    console.error('GET /profile error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
});

router.put('/', requireAuth, async (req, res) => {
  try {
    const db = getDb();
    const VALID_LAYOUT_VARIANTS = ['stacked', 'split', 'minimal'];
    const VALID_SECTIONS = ['featured', 'links', 'projects', 'socials', 'contact'];

    const allowed = [
      'name', 'bio', 'avatar_url', 'username', 'theme',
      'social_twitter', 'social_github', 'social_linkedin', 'social_instagram',
      'button_style', 'announcement', 'spotify_url',
      'custom_theme_json', 'dashboard_theme', 'font_pair',
      'og_title', 'og_description', 'og_image_url', 'favicon_url',
      'hide_branding', 'webhook_url', 'email_blocklist',
      'featured_block_json', 'custom_domain', 'email_capture_enabled',
      'layout_variant', 'section_order_json', 'show_projects', 'show_socials', 'show_contact',
    ];

    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }

    if (updates.hide_branding !== undefined) {
      const u = await db.get('SELECT is_paid FROM users WHERE id = ?', [req.user.id]);
      if (!u?.is_paid) {
        delete updates.hide_branding;
      } else {
        updates.hide_branding = updates.hide_branding ? 1 : 0;
      }
    }

    if (updates.email_capture_enabled !== undefined) {
      updates.email_capture_enabled = updates.email_capture_enabled ? 1 : 0;
    }

    if (updates.username !== undefined) {
      if (!USERNAME_REGEX.test(updates.username)) {
        return res.status(400).json({ success: false, message: 'Username must be 3–30 characters and contain only letters, numbers, or underscores.' });
      }
      const conflict = await db.get(
        'SELECT id FROM users WHERE username = ? AND id != ?',
        [updates.username, req.user.id]
      );
      if (conflict) {
        return res.status(400).json({ success: false, message: 'That username is already taken.' });
      }
    }

    if (req.body.page_password !== undefined) {
      const pw = req.body.page_password;
      if (pw === '' || pw === null) {
        updates.page_password_hash = null;
      } else if (typeof pw === 'string' && pw.length >= 4) {
        updates.page_password_hash = await bcrypt.hash(pw, 10);
      } else if (typeof pw === 'string') {
        return res.status(400).json({ success: false, message: 'Page password must be at least 4 characters or empty to remove.' });
      }
    }

    if (updates.show_projects !== undefined) updates.show_projects = updates.show_projects ? 1 : 0;
    if (updates.show_socials !== undefined) updates.show_socials = updates.show_socials ? 1 : 0;
    if (updates.show_contact !== undefined) updates.show_contact = updates.show_contact ? 1 : 0;

    if (updates.layout_variant !== undefined) {
      if (!VALID_LAYOUT_VARIANTS.includes(updates.layout_variant)) {
        return res.status(400).json({ success: false, message: `layout_variant must be one of: ${VALID_LAYOUT_VARIANTS.join(', ')}.` });
      }
    }

    if (updates.section_order_json !== undefined) {
      if (updates.section_order_json === null) {
        // allow clearing
      } else {
        let parsed;
        try {
          parsed = typeof updates.section_order_json === 'string'
            ? JSON.parse(updates.section_order_json)
            : updates.section_order_json;
        } catch {
          return res.status(400).json({ success: false, message: 'section_order_json must be valid JSON.' });
        }
        if (!Array.isArray(parsed) || !parsed.includes('links')) {
          return res.status(400).json({ success: false, message: "section_order_json must be an array containing 'links'." });
        }
        const unknownSections = parsed.filter((s) => !VALID_SECTIONS.includes(s));
        if (unknownSections.length > 0) {
          return res.status(400).json({ success: false, message: `Unknown sections: ${unknownSections.join(', ')}.` });
        }
        updates.section_order_json = JSON.stringify(parsed);
      }
    }

    if (updates.custom_theme_json !== undefined && updates.custom_theme_json !== null) {
      updates.custom_theme_json = typeof updates.custom_theme_json === 'string'
        ? updates.custom_theme_json
        : JSON.stringify(updates.custom_theme_json);
    }

    if (updates.featured_block_json !== undefined && updates.featured_block_json !== null) {
      updates.featured_block_json = typeof updates.featured_block_json === 'string'
        ? updates.featured_block_json
        : JSON.stringify(updates.featured_block_json);
    }

    if (Object.keys(updates).length > 0) {
      const setClauses = Object.keys(updates).map((k) => `${k} = ?`).join(', ');
      const values = [...Object.values(updates), req.user.id];
      await db.run(`UPDATE users SET ${setClauses} WHERE id = ?`, values);
    }

    const user = await db.get('SELECT * FROM users WHERE id = ?', [req.user.id]);
    return res.json({ success: true, data: { user: stripHash(user) } });
  } catch (err) {
    console.error('PUT /profile error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
});

router.post('/:username/view', async (req, res) => {
  try {
    const db = getDb();
    await db.run(
      'UPDATE users SET profile_views = profile_views + 1 WHERE username = ?',
      [req.params.username]
    );
    return res.json({ success: true });
  } catch (err) {
    console.error('POST /profile/:username/view error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
});

router.post('/:username/unlock', async (req, res) => {
  try {
    const db = getDb();
    const user = await db.get(
      'SELECT id, page_password_hash FROM users WHERE username = ?',
      [req.params.username]
    );
    if (!user || !user.page_password_hash) {
      return res.status(400).json({ success: false, message: 'This profile is not password-protected.' });
    }
    const { password } = req.body || {};
    if (!password || typeof password !== 'string') {
      return res.status(400).json({ success: false, message: 'password is required.' });
    }
    const ok = await bcrypt.compare(password, user.page_password_hash);
    if (!ok) {
      return res.status(401).json({ success: false, message: 'Incorrect password.' });
    }
    const unlockToken = jwt.sign({ typ: 'page', uid: user.id }, SECRET, { expiresIn: '7d' });
    return res.json({ success: true, data: { unlockToken } });
  } catch (err) {
    console.error('POST /profile/:username/unlock error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
});

router.get('/:username', async (req, res) => {
  try {
    const db = getDb();
    const user = await db.get('SELECT * FROM users WHERE username = ?', [req.params.username]);
    if (!user) return res.status(404).json({ success: false, message: 'Profile not found.' });

    const unlockHeader = req.headers['x-page-unlock'];
    let unlocked = !user.page_password_hash;
    if (user.page_password_hash && unlockHeader) {
      unlocked = verifyPageUnlock(unlockHeader, user.id);
    }

    if (user.page_password_hash && !unlocked) {
      const links = [];
      const projects = [];
      return res.json({
        success: true,
        data: {
          user: publicUserPayload(user, { locked: true }),
          links,
          projects,
        },
      });
    }

    const rawLinks = await getLinks(db, user.id);
    const links = sortLinksForPublic(rawLinks);
    const projects = await getProjects(db, user.id);

    return res.json({
      success: true,
      data: {
        user: publicUserPayload(user, { locked: false }),
        links,
        projects,
      },
    });
  } catch (err) {
    console.error('GET /profile/:username error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
});

module.exports = router;
