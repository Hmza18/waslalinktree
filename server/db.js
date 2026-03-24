const sqlite3 = require('sqlite3');
const { open } = require('sqlite');
const path = require('path');
const fs = require('fs');

const dataDir = path.join(__dirname, 'data');
fs.mkdirSync(dataDir, { recursive: true });

let _db = null;

async function initDb() {
  _db = await open({
    filename: path.join(dataDir, 'linkinbio.db'),
    driver: sqlite3.Database,
  });

  await _db.run('PRAGMA journal_mode = WAL');
  await _db.run('PRAGMA foreign_keys = ON');

  await _db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT DEFAULT '',
      bio TEXT DEFAULT '',
      avatar_url TEXT DEFAULT '',
      is_paid INTEGER DEFAULT 0,
      theme TEXT DEFAULT 'light',
      social_twitter TEXT DEFAULT '',
      social_github TEXT DEFAULT '',
      social_linkedin TEXT DEFAULT '',
      social_instagram TEXT DEFAULT '',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS links (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      url TEXT NOT NULL,
      icon TEXT DEFAULT '🔗',
      order_index INTEGER DEFAULT 0,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      url TEXT DEFAULT '',
      tags TEXT DEFAULT '[]',
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      sender_name TEXT NOT NULL,
      sender_email TEXT NOT NULL,
      body TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  // Migrations — safe to run on every startup
  const migrations = [
    "ALTER TABLE users ADD COLUMN button_style TEXT DEFAULT 'rounded'",
    "ALTER TABLE users ADD COLUMN announcement TEXT",
    "ALTER TABLE users ADD COLUMN spotify_url TEXT",
    "ALTER TABLE users ADD COLUMN profile_views INTEGER DEFAULT 0",
    "ALTER TABLE links ADD COLUMN click_count INTEGER DEFAULT 0",
    "ALTER TABLE links ADD COLUMN section_label TEXT",
    `CREATE TABLE IF NOT EXISTS analytics (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    link_id INTEGER NOT NULL,
    clicked_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`,
    // Wasla Premium — profile & design
    "ALTER TABLE users ADD COLUMN custom_theme_json TEXT",
    "ALTER TABLE users ADD COLUMN dashboard_theme TEXT DEFAULT 'system'",
    "ALTER TABLE users ADD COLUMN font_pair TEXT DEFAULT 'default'",
    "ALTER TABLE users ADD COLUMN og_title TEXT",
    "ALTER TABLE users ADD COLUMN og_description TEXT",
    "ALTER TABLE users ADD COLUMN og_image_url TEXT",
    "ALTER TABLE users ADD COLUMN favicon_url TEXT",
    "ALTER TABLE users ADD COLUMN page_password_hash TEXT",
    "ALTER TABLE users ADD COLUMN hide_branding INTEGER DEFAULT 0",
    "ALTER TABLE users ADD COLUMN webhook_url TEXT",
    "ALTER TABLE users ADD COLUMN email_blocklist TEXT",
    "ALTER TABLE users ADD COLUMN featured_block_json TEXT",
    "ALTER TABLE users ADD COLUMN custom_domain TEXT",
    "ALTER TABLE users ADD COLUMN email_capture_enabled INTEGER DEFAULT 0",
    // Links — smart redirects & scheduling
    "ALTER TABLE links ADD COLUMN slug TEXT",
    "ALTER TABLE links ADD COLUMN is_draft INTEGER DEFAULT 0",
    "ALTER TABLE links ADD COLUMN visible_from TEXT",
    "ALTER TABLE links ADD COLUMN visible_until TEXT",
    "ALTER TABLE links ADD COLUMN utm_source TEXT",
    "ALTER TABLE links ADD COLUMN utm_medium TEXT",
    "ALTER TABLE links ADD COLUMN utm_campaign TEXT",
    "ALTER TABLE links ADD COLUMN utm_term TEXT",
    "ALTER TABLE links ADD COLUMN utm_content TEXT",
    "ALTER TABLE links ADD COLUMN is_featured INTEGER DEFAULT 0",
    // Rich analytics rows
    "ALTER TABLE analytics ADD COLUMN referrer TEXT",
    "ALTER TABLE analytics ADD COLUMN visitor_hash TEXT",
    "ALTER TABLE analytics ADD COLUMN user_agent TEXT",
    "ALTER TABLE analytics ADD COLUMN device_guess TEXT",
    `CREATE TABLE IF NOT EXISTS email_subscribers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      email TEXT NOT NULL,
      verify_token TEXT,
      verified_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )`,
    `CREATE UNIQUE INDEX IF NOT EXISTS idx_subscriber_user_email ON email_subscribers(user_id, email)`,
    // Layout & section customisation
    "ALTER TABLE users ADD COLUMN layout_variant TEXT DEFAULT 'stacked'",
    "ALTER TABLE users ADD COLUMN section_order_json TEXT",
    "ALTER TABLE users ADD COLUMN show_projects INTEGER DEFAULT 1",
    "ALTER TABLE users ADD COLUMN show_socials INTEGER DEFAULT 1",
    "ALTER TABLE users ADD COLUMN show_contact INTEGER DEFAULT 1",
    // Inbox: contact form messages can be marked read inside Wasla
    "ALTER TABLE messages ADD COLUMN read_at DATETIME",
  ];

  for (const sql of migrations) {
    try {
      await _db.run(sql);
    } catch (e) {
      // Column already exists — ignore
    }
  }

  const { seedDemoProfile } = require('./seedDemo');
  await seedDemoProfile(_db);

  return _db;
}

function getDb() {
  if (!_db) throw new Error('Database not initialized. Call initDb() first.');
  return _db;
}

module.exports = { initDb, getDb };
