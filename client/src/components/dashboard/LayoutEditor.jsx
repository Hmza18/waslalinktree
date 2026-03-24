import { motion } from 'framer-motion';
import styles from './LayoutEditor.module.css';

const DEFAULT_SECTION_ORDER = ['featured', 'links', 'projects', 'socials', 'contact'];

const LAYOUT_VARIANTS = [
  {
    id: 'stacked',
    label: 'Stacked',
    description: 'Single centered column',
    preview: 'stacked',
  },
  {
    id: 'split',
    label: 'Split',
    description: 'Profile sidebar + content',
    preview: 'split',
  },
  {
    id: 'minimal',
    label: 'Minimal',
    description: 'Compact, links-first',
    preview: 'minimal',
  },
];

const SECTION_LABELS = {
  featured: 'Featured block',
  links: 'Links',
  projects: 'Projects',
  socials: 'Social icons',
  contact: 'Contact form',
};

function getSectionOrder(sectionOrderJson) {
  if (Array.isArray(sectionOrderJson)) return ensureLinks(sectionOrderJson);
  return DEFAULT_SECTION_ORDER;
}

function ensureLinks(order) {
  if (!order.includes('links')) return ['links', ...order];
  return order;
}

function moveItem(arr, index, direction) {
  const next = [...arr];
  const target = index + direction;
  if (target < 0 || target >= next.length) return arr;
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

export default function LayoutEditor({ user, onFieldChange }) {
  const layoutVariant = user?.layout_variant || 'stacked';
  const sectionOrder = getSectionOrder(user?.section_order_json);

  const handleMove = (index, direction) => {
    const next = moveItem(sectionOrder, index, direction);
    onFieldChange('section_order_json', next);
  };

  const handleReset = () => {
    onFieldChange('section_order_json', DEFAULT_SECTION_ORDER);
  };

  return (
    <motion.div
      className={styles.editor}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <h2 className={styles.sectionTitle}>Page layout</h2>
      <p className={styles.sectionHint}>Controls how your public page is structured.</p>

      <div className={styles.layoutGrid}>
        {LAYOUT_VARIANTS.map((v) => (
          <button
            key={v.id}
            type="button"
            className={`${styles.layoutCard} ${layoutVariant === v.id ? styles.layoutCardActive : ''}`}
            onClick={() => onFieldChange('layout_variant', v.id)}
            aria-pressed={layoutVariant === v.id}
          >
            <LayoutPreviewIcon variant={v.preview} />
            <span className={styles.layoutLabel}>{v.label}</span>
            <span className={styles.layoutDesc}>{v.description}</span>
            {layoutVariant === v.id && (
              <span className={styles.check} aria-hidden="true">✓</span>
            )}
          </button>
        ))}
      </div>

      <hr className={styles.divider} />
      <h2 className={styles.sectionTitle}>Section visibility</h2>
      <p className={styles.sectionHint}>Toggle which sections appear on your public page.</p>

      <div className={styles.toggleList}>
        <label className={styles.toggleRow}>
          <input
            type="checkbox"
            checked={!!user?.show_projects}
            onChange={(e) => onFieldChange('show_projects', e.target.checked)}
          />
          <span>Show Projects section</span>
        </label>
        <label className={styles.toggleRow}>
          <input
            type="checkbox"
            checked={!!user?.show_socials}
            onChange={(e) => onFieldChange('show_socials', e.target.checked)}
          />
          <span>Show Social icons</span>
        </label>
        <label className={styles.toggleRow}>
          <input
            type="checkbox"
            checked={!!user?.show_contact}
            onChange={(e) => onFieldChange('show_contact', e.target.checked)}
          />
          <span>Show Contact form</span>
        </label>
      </div>

      <hr className={styles.divider} />
      <div className={styles.orderHeader}>
        <div>
          <h2 className={styles.sectionTitle}>Section order</h2>
          <p className={styles.sectionHint}>Drag or use arrows to reorder content blocks.</p>
        </div>
        <button type="button" className={styles.resetBtn} onClick={handleReset}>
          Reset
        </button>
      </div>

      <ol className={styles.orderList}>
        {sectionOrder.map((sectionId, index) => (
          <li key={sectionId} className={styles.orderItem}>
            <span className={styles.orderDrag} aria-hidden="true">⠿</span>
            <span className={styles.orderLabel}>{SECTION_LABELS[sectionId] ?? sectionId}</span>
            {sectionId === 'links' && (
              <span className={styles.requiredBadge}>required</span>
            )}
            <div className={styles.orderBtns}>
              <button
                type="button"
                className={styles.orderBtn}
                onClick={() => handleMove(index, -1)}
                disabled={index === 0}
                aria-label={`Move ${SECTION_LABELS[sectionId] ?? sectionId} up`}
              >
                ↑
              </button>
              <button
                type="button"
                className={styles.orderBtn}
                onClick={() => handleMove(index, 1)}
                disabled={index === sectionOrder.length - 1}
                aria-label={`Move ${SECTION_LABELS[sectionId] ?? sectionId} down`}
              >
                ↓
              </button>
            </div>
          </li>
        ))}
      </ol>
    </motion.div>
  );
}

function LayoutPreviewIcon({ variant }) {
  if (variant === 'stacked') {
    return (
      <svg className={styles.previewIcon} viewBox="0 0 64 56" fill="none" aria-hidden="true">
        <rect x="16" y="4" width="32" height="8" rx="4" fill="currentColor" opacity="0.25" />
        <rect x="8" y="18" width="48" height="6" rx="3" fill="currentColor" opacity="0.5" />
        <rect x="8" y="28" width="48" height="6" rx="3" fill="currentColor" opacity="0.5" />
        <rect x="8" y="38" width="48" height="6" rx="3" fill="currentColor" opacity="0.5" />
        <rect x="8" y="48" width="48" height="6" rx="3" fill="currentColor" opacity="0.3" />
      </svg>
    );
  }
  if (variant === 'split') {
    return (
      <svg className={styles.previewIcon} viewBox="0 0 64 56" fill="none" aria-hidden="true">
        <rect x="4" y="4" width="20" height="20" rx="10" fill="currentColor" opacity="0.25" />
        <rect x="4" y="28" width="20" height="6" rx="3" fill="currentColor" opacity="0.2" />
        <rect x="4" y="38" width="20" height="4" rx="2" fill="currentColor" opacity="0.15" />
        <rect x="28" y="4" width="32" height="7" rx="3" fill="currentColor" opacity="0.5" />
        <rect x="28" y="15" width="32" height="7" rx="3" fill="currentColor" opacity="0.5" />
        <rect x="28" y="26" width="32" height="7" rx="3" fill="currentColor" opacity="0.5" />
        <rect x="28" y="37" width="32" height="7" rx="3" fill="currentColor" opacity="0.35" />
        <rect x="28" y="48" width="32" height="6" rx="3" fill="currentColor" opacity="0.2" />
      </svg>
    );
  }
  // minimal
  return (
    <svg className={styles.previewIcon} viewBox="0 0 64 56" fill="none" aria-hidden="true">
      <rect x="20" y="4" width="24" height="24" rx="12" fill="currentColor" opacity="0.2" />
      <rect x="10" y="32" width="44" height="6" rx="3" fill="currentColor" opacity="0.5" />
      <rect x="10" y="42" width="44" height="6" rx="3" fill="currentColor" opacity="0.4" />
    </svg>
  );
}
