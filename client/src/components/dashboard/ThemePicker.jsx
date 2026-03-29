import { motion } from 'framer-motion';
import CustomThemePanel from './CustomThemePanel.jsx';
import ProfileTemplates from './ProfileTemplates.jsx';
import styles from './ThemePicker.module.css';

const THEMES = [
  {
    id: 'Sahara',
    label: 'Sahara',
    bg: '#F5F0E8',
    card: '#FFF8F0',
    text: '#1C1410',
    accent: '#C4622D',
  },
  {
    id: 'Midnight',
    label: 'Midnight',
    bg: '#0D0D0D',
    card: '#1A1A1A',
    text: '#F5F0E8',
    accent: '#C4622D',
  },
  {
    id: 'Bloom',
    label: 'Bloom',
    bg: '#FFF0F3',
    card: '#FFE4EA',
    text: '#3D1A20',
    accent: '#E05C7A',
  },
  {
    id: 'Slate',
    label: 'Slate',
    bg: '#1E2128',
    card: '#2A2D35',
    text: '#E8EAF0',
    accent: '#7C9EFF',
  },
  {
    id: 'Olive',
    label: 'Olive',
    bg: '#F2F5EE',
    card: '#E8EDE0',
    text: '#1F2A18',
    accent: '#5A7A3A',
  },
];

const FONT_PAIRS = [
  { id: 'default', label: 'System default' },
  { id: 'dm', label: 'DM Sans + DM Serif' },
  { id: 'fraunces', label: 'DM Sans + Fraunces' },
];

const DASH_THEMES = [
  { id: 'system', label: 'Match app theme' },
  { id: 'light', label: 'Light dashboard' },
  { id: 'dark', label: 'Dark dashboard (pro)' },
];

export default function ThemePicker({ user, onFieldChange }) {
  const currentTheme = user?.theme || 'Sahara';
  const custom = user?.custom_theme_json || {};
  const isCustom = currentTheme === 'Custom';

  const handlePreset = (id) => {
    onFieldChange('theme', id);
    if (id !== 'Custom') {
      onFieldChange('custom_theme_json', null);
    }
  };

  const handlePickCustom = () => {
    onFieldChange('theme', 'Custom');
    if (!user?.custom_theme_json) {
      const preset = THEMES.find((x) => x.id === 'Sahara');
      onFieldChange('custom_theme_json', {
        bg: preset.bg,
        card: preset.card,
        text: preset.text,
        accent: preset.accent,
      });
    }
  };

  const handleCustomColors = (next) => {
    onFieldChange('theme', 'Custom');
    onFieldChange('custom_theme_json', next);
  };

  return (
    <motion.div
      className={styles.picker}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <ProfileTemplates user={user} onFieldChange={onFieldChange} />

      <h2 className={styles.title}>Profile theme</h2>
      <p className={styles.subtitle}>Presets or full custom colors for your public page</p>

      <div className={styles.grid}>
        {THEMES.map((theme) => (
          <button
            key={theme.id}
            type="button"
            className={`${styles.card} ${currentTheme === theme.id ? styles.cardActive : ''}`}
            onClick={() => handlePreset(theme.id)}
            aria-pressed={currentTheme === theme.id}
          >
            <div className={styles.preview} style={{ background: theme.bg }}>
              <div
                className={styles.previewCard}
                style={{ background: theme.card, borderColor: `${theme.accent}40` }}
              >
                <div className={styles.previewBar} style={{ background: theme.accent }} />
                <div
                  className={styles.previewBar}
                  style={{ background: `${theme.accent}99`, width: '60%' }}
                />
              </div>
            </div>
            <span className={styles.label}>{theme.label}</span>
            {currentTheme === theme.id && (
              <span className={styles.check} aria-hidden="true">
                ✓
              </span>
            )}
          </button>
        ))}
        <button
          type="button"
          className={`${styles.card} ${isCustom ? styles.cardActive : ''}`}
          onClick={handlePickCustom}
          aria-pressed={isCustom}
        >
          <div className={styles.preview} style={{ background: custom.bg || '#444' }}>
            <div
              className={styles.previewCard}
              style={{
                background: custom.card || '#fafafa',
                borderColor: `${custom.accent || '#c4622d'}40`,
              }}
            >
              <div className={styles.previewBar} style={{ background: custom.accent || '#c4622d' }} />
            </div>
          </div>
          <span className={styles.label}>Custom</span>
          {isCustom && (
            <span className={styles.check} aria-hidden="true">
              ✓
            </span>
          )}
        </button>
      </div>

      {isCustom && <CustomThemePanel customTheme={custom} onChange={handleCustomColors} />}

      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Typography</h3>
        <p className={styles.subtitle}>Google Fonts load on your public page only</p>
        <select
          className={styles.select}
          value={user?.font_pair || 'default'}
          onChange={(e) => onFieldChange('font_pair', e.target.value)}
          aria-label="Font pairing"
        >
          {FONT_PAIRS.map((f) => (
            <option key={f.id} value={f.id}>
              {f.label}
            </option>
          ))}
        </select>
      </div>

      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Dashboard appearance</h3>
        <p className={styles.subtitle}>Editor chrome — separate from your public page</p>
        <select
          className={styles.select}
          value={user?.dashboard_theme || 'system'}
          onChange={(e) => onFieldChange('dashboard_theme', e.target.value)}
          aria-label="Dashboard theme"
        >
          {DASH_THEMES.map((d) => (
            <option key={d.id} value={d.id}>
              {d.label}
            </option>
          ))}
        </select>
      </div>
    </motion.div>
  );
}
