import { motion } from 'framer-motion';
import styles from './ProfileEditor.module.css';

export default function ProfileEditor({ user, onFieldChange }) {
  const fb = user?.featured_block_json && typeof user.featured_block_json === 'object'
    ? user.featured_block_json
    : {};

  const setFeatured = (patch) => {
    onFieldChange('featured_block_json', { ...fb, ...patch });
  };

  return (
    <motion.form
      className={styles.editor}
      onSubmit={(event) => event.preventDefault()}
      noValidate
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <h2 className={styles.sectionTitle}>Profile</h2>

      <div className={styles.field}>
        <label htmlFor="profile-name" className={styles.label}>Display Name</label>
        <input
          id="profile-name"
          type="text"
          className={styles.input}
          placeholder="Your Name"
          value={user?.name || ''}
          onChange={(e) => onFieldChange('name', e.target.value)}
          autoComplete="name"
        />
      </div>

      <div className={styles.field}>
        <label htmlFor="profile-username" className={styles.label}>Username</label>
        <input
          id="profile-username"
          type="text"
          className={styles.input}
          placeholder="yourname"
          value={user?.username || ''}
          onChange={(e) => onFieldChange('username', e.target.value.toLowerCase())}
          pattern="[a-z0-9_\-]+"
          minLength={3}
          maxLength={30}
          required
        />
        <span className={styles.hint}>Your page will be at /u/{user?.username || 'yourname'}</span>
      </div>

      <div className={styles.field}>
        <label htmlFor="profile-bio" className={styles.label}>Bio</label>
        <textarea
          id="profile-bio"
          className={styles.textarea}
          placeholder="A short description about yourself…"
          value={user?.bio || ''}
          onChange={(e) => onFieldChange('bio', e.target.value)}
          maxLength={200}
          rows={3}
        />
      </div>

      <div className={styles.field}>
        <label htmlFor="profile-avatar" className={styles.label}>Avatar URL</label>
        <input
          id="profile-avatar"
          type="url"
          className={styles.input}
          placeholder="https://example.com/photo.jpg"
          value={user?.avatar_url || ''}
          onChange={(e) => onFieldChange('avatar_url', e.target.value)}
          autoComplete="photo"
        />
      </div>

      <div className={styles.field}>
        <label htmlFor="profile-announcement" className={styles.label}>
          Announcement Banner <span className={styles.hint}>(max 100 chars — shown at top of your page)</span>
        </label>
        <textarea
          id="profile-announcement"
          className={styles.textarea}
          placeholder="Exciting news! Check out my new course…"
          value={user?.announcement || ''}
          onChange={(e) => onFieldChange('announcement', e.target.value)}
          maxLength={100}
          rows={2}
        />
      </div>

      <div className={styles.field}>
        <label htmlFor="profile-spotify" className={styles.label}>Spotify Embed URL</label>
        <input
          id="profile-spotify"
          type="url"
          className={styles.input}
          placeholder="https://open.spotify.com/track/..."
          value={user?.spotify_url || ''}
          onChange={(e) => onFieldChange('spotify_url', e.target.value)}
        />
        <span className={styles.hint}>Paste a Spotify track, album, or playlist URL</span>
      </div>

      <div className={styles.field}>
        <label htmlFor="profile-btnstyle" className={styles.label}>Link Button Style</label>
        <select
          id="profile-btnstyle"
          className={styles.select}
          value={user?.button_style || 'rounded'}
          onChange={(e) => onFieldChange('button_style', e.target.value)}
        >
          <option value="rounded">Rounded</option>
          <option value="pill">Pill</option>
          <option value="sharp">Sharp</option>
          <option value="outline">Outline</option>
        </select>
      </div>

      <hr className={styles.divider} />
      <h2 className={styles.sectionTitle}>Featured block</h2>
      <p className={styles.sectionHint}>Hero strip, CTA, or countdown — appears above your links.</p>

      <label className={styles.checkboxRow}>
        <input
          type="checkbox"
          checked={!!fb.enabled}
          onChange={(e) => setFeatured({ enabled: e.target.checked })}
        />
        <span>Show featured block</span>
      </label>

      {fb.enabled ? (
        <div className={styles.nested}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="fb-headline">Headline</label>
            <input
              id="fb-headline"
              className={styles.input}
              value={fb.headline || ''}
              onChange={(e) => setFeatured({ headline: e.target.value })}
              placeholder="New drop"
            />
          </div>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="fb-sub">Subheadline</label>
            <input
              id="fb-sub"
              className={styles.input}
              value={fb.subheadline || ''}
              onChange={(e) => setFeatured({ subheadline: e.target.value })}
              placeholder="Limited run"
            />
          </div>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="fb-cta">CTA label</label>
            <input
              id="fb-cta"
              className={styles.input}
              value={fb.ctaLabel || ''}
              onChange={(e) => setFeatured({ ctaLabel: e.target.value })}
              placeholder="Shop now"
            />
          </div>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="fb-url">CTA URL</label>
            <input
              id="fb-url"
              type="url"
              className={styles.input}
              value={fb.ctaUrl || ''}
              onChange={(e) => setFeatured({ ctaUrl: e.target.value })}
              placeholder="https://"
            />
          </div>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="fb-count">Countdown end (optional)</label>
            <input
              id="fb-count"
              type="datetime-local"
              className={styles.input}
              value={fb.countdownEnd ? fb.countdownEnd.slice(0, 16) : ''}
              onChange={(e) => setFeatured({ countdownEnd: e.target.value ? new Date(e.target.value).toISOString() : '' })}
            />
          </div>
        </div>
      ) : null}

      <hr className={styles.divider} />
      <h2 className={styles.sectionTitle}>SEO & sharing</h2>
      <p className={styles.sectionHint}>Used when people share your page. Full OG previews need SSR or prerender in production.</p>

      <div className={styles.field}>
        <label htmlFor="og-title" className={styles.label}>Share title</label>
        <input
          id="og-title"
          className={styles.input}
          value={user?.og_title || ''}
          onChange={(e) => onFieldChange('og_title', e.target.value)}
          placeholder="Defaults to your name"
        />
      </div>
      <div className={styles.field}>
        <label htmlFor="og-desc" className={styles.label}>Share description</label>
        <textarea
          id="og-desc"
          className={styles.textarea}
          rows={2}
          value={user?.og_description || ''}
          onChange={(e) => onFieldChange('og_description', e.target.value)}
          placeholder="Short description for social previews"
        />
      </div>
      <div className={styles.field}>
        <label htmlFor="og-img" className={styles.label}>OG image URL</label>
        <input
          id="og-img"
          type="url"
          className={styles.input}
          value={user?.og_image_url || ''}
          onChange={(e) => onFieldChange('og_image_url', e.target.value)}
          placeholder="https://… 1200×630 recommended"
        />
      </div>
      <div className={styles.field}>
        <label htmlFor="fav" className={styles.label}>Favicon URL</label>
        <input
          id="fav"
          type="url"
          className={styles.input}
          value={user?.favicon_url || ''}
          onChange={(e) => onFieldChange('favicon_url', e.target.value)}
          placeholder="https://… .png or .ico"
        />
      </div>

      <hr className={styles.divider} />
      <h2 className={styles.sectionTitle}>Email capture</h2>
      <label className={styles.checkboxRow}>
        <input
          type="checkbox"
          checked={!!user?.email_capture_enabled}
          onChange={(e) => onFieldChange('email_capture_enabled', e.target.checked)}
        />
        <span>Show opt-in form on public page (double opt-in)</span>
      </label>

      <hr className={styles.divider} />
      <h2 className={styles.sectionTitle}>Security & privacy</h2>

      <div className={styles.field}>
        <label htmlFor="page-pw" className={styles.label}>Page password</label>
        <input
          id="page-pw"
          type="password"
          className={styles.input}
          autoComplete="new-password"
          value={user?.page_password ?? ''}
          onChange={(e) => onFieldChange('page_password', e.target.value)}
          placeholder="Leave empty for public page"
        />
        <span className={styles.hint}>Set a password to hide links until visitors unlock. Save to apply. Clear to remove.</span>
      </div>

      <div className={styles.field}>
        <label htmlFor="blocklist" className={styles.label}>Message blocklist</label>
        <textarea
          id="blocklist"
          className={styles.textarea}
          rows={3}
          value={user?.email_blocklist || ''}
          onChange={(e) => onFieldChange('email_blocklist', e.target.value)}
          placeholder="one@example.com&#10;@spamdomain.com"
        />
        <span className={styles.hint}>Block contact messages from these emails or domains (comma or newline separated).</span>
      </div>

      <hr className={styles.divider} />
      <h2 className={styles.sectionTitle}>Integrations</h2>

      <div className={styles.field}>
        <label htmlFor="webhook" className={styles.label}>Webhook URL</label>
        <input
          id="webhook"
          type="url"
          className={styles.input}
          value={user?.webhook_url || ''}
          onChange={(e) => onFieldChange('webhook_url', e.target.value)}
          placeholder="https://hooks.zapier.com/…"
        />
        <span className={styles.hint}>POST JSON when you receive a contact message (event: message.received). Messages are always stored in Dashboard → Messages.</span>
      </div>

      <hr className={styles.divider} />
      <h2 className={styles.sectionTitle}>Domain & branding</h2>

      <div className={styles.field}>
        <label htmlFor="domain" className={styles.label}>Custom domain (planned)</label>
        <input
          id="domain"
          className={styles.input}
          value={user?.custom_domain || ''}
          onChange={(e) => onFieldChange('custom_domain', e.target.value)}
          placeholder="links.yourbrand.com"
        />
        <span className={styles.hint}>DNS + SSL setup is required — we store your target for future verification.</span>
      </div>

      {user?.is_paid ? (
        <label className={styles.checkboxRow}>
          <input
            type="checkbox"
            checked={!!user?.hide_branding}
            onChange={(e) => onFieldChange('hide_branding', e.target.checked)}
          />
          <span>Hide “Made with Wasla” on my page</span>
        </label>
      ) : (
        <p className={styles.sectionHint}>Upgrade to Pro to hide Wasla branding.</p>
      )}

      <hr className={styles.divider} />
      <h2 className={styles.sectionTitle}>Social Links</h2>

      <div className={styles.socialGrid}>
        {[
          { key: 'social_twitter', label: 'Twitter', placeholder: 'https://twitter.com/username' },
          { key: 'social_github', label: 'GitHub', placeholder: 'https://github.com/username' },
          { key: 'social_linkedin', label: 'LinkedIn', placeholder: 'https://linkedin.com/in/username' },
          { key: 'social_instagram', label: 'Instagram', placeholder: 'https://instagram.com/username' },
        ].map(({ key, label, placeholder }) => (
          <div key={key} className={styles.socialField}>
            <span className={styles.socialLabel}>{label}</span>
            <input
              type="url"
              className={styles.input}
              placeholder={placeholder}
              value={user?.[key] || ''}
              onChange={(e) => onFieldChange(key, e.target.value)}
              aria-label={`${label} URL`}
            />
          </div>
        ))}
      </div>
    </motion.form>
  );
}
