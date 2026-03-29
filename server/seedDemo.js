const bcrypt = require('bcryptjs');

/** Reserved marketing username; landing “See example” points here. */
const DEMO_USERNAME = 'demo';
const DEMO_EMAIL = 'demo@wasla.local';

/**
 * Ensures a showcase profile exists at /u/demo (idempotent).
 * Login (optional): email demo@wasla.local — password stored only in DB; see comment after seed.
 */
async function seedDemoProfile(db) {
  const existing = await db.get('SELECT id FROM users WHERE username = ?', [DEMO_USERNAME]);
  if (existing) return;

  const password_hash = await bcrypt.hash('waslademo24', 10);

  const featured = JSON.stringify({
    enabled: true,
    headline: 'Welcome to Wasla',
    subheadline: 'This is a sample page. Sign up to build your own.',
    ctaLabel: 'Get started',
    ctaUrl: '/signup',
  });

  const ins = await db.run(
    `INSERT INTO users (
      username, email, password_hash, name, bio, theme,
      button_style, font_pair, layout_variant,
      featured_block_json,
      social_github
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      DEMO_USERNAME,
      DEMO_EMAIL,
      password_hash,
      'Wasla Demo',
      'A sample link-in-bio page — yours can look like this in minutes.',
      'Sahara',
      'rounded',
      'dm',
      'stacked',
      featured,
      '',
    ]
  );

  const userId = ins.lastID;

  const links = [
    { title: 'Get started free', url: '/signup', icon: '✨', order_index: 0 },
    { title: 'Unlock Wasla ($8.99)', url: '/checkout', icon: '✦', order_index: 1 },
    { title: 'Back to home', url: '/', icon: '⌂', order_index: 2 },
  ];

  for (const l of links) {
    await db.run(
      'INSERT INTO links (user_id, title, url, icon, order_index) VALUES (?, ?, ?, ?, ?)',
      [userId, l.title, l.url, l.icon, l.order_index]
    );
  }

  await db.run(
    `INSERT INTO projects (user_id, title, description, url, tags) VALUES (?, ?, ?, ?, ?)`,
    [
      userId,
      'Project showcase',
      'Add repos, launches, or portfolio pieces from your dashboard.',
      '/signup',
      JSON.stringify(['Demo']),
    ]
  );

  console.log(`[wasla] Seeded demo profile: /u/${DEMO_USERNAME} (login ${DEMO_EMAIL} if you need to edit it)`);
}

module.exports = { seedDemoProfile, DEMO_USERNAME };
