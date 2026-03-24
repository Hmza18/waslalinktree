import { contrastLabel, contrastRatio } from '../../utils/contrast.js';
import styles from './CustomThemePanel.module.css';

const DEFAULT_CUSTOM = {
  bg: '#F5F0E8',
  card: '#FFF8F0',
  text: '#1C1410',
  accent: '#C4622D',
};

export default function CustomThemePanel({ customTheme, onChange }) {
  const t = { ...DEFAULT_CUSTOM, ...(customTheme || {}) };
  const textOnCard = contrastRatio(t.text, t.card);
  const accentOnCard = contrastRatio(t.accent, t.card);

  const set = (key, value) => {
    onChange({ ...t, [key]: value });
  };

  return (
    <div className={styles.panel}>
      <h3 className={styles.heading}>Custom colors</h3>
      <p className={styles.hint}>Public page only. We check contrast for body text and accents.</p>
      <div className={styles.row}>
        <label className={styles.colorLabel}>
          <span>Background</span>
          <input type="color" value={t.bg} onChange={(e) => set('bg', e.target.value)} aria-label="Background color" />
        </label>
        <label className={styles.colorLabel}>
          <span>Cards</span>
          <input type="color" value={t.card} onChange={(e) => set('card', e.target.value)} aria-label="Card color" />
        </label>
        <label className={styles.colorLabel}>
          <span>Text</span>
          <input type="color" value={t.text} onChange={(e) => set('text', e.target.value)} aria-label="Text color" />
        </label>
        <label className={styles.colorLabel}>
          <span>Accent</span>
          <input type="color" value={t.accent} onChange={(e) => set('accent', e.target.value)} aria-label="Accent color" />
        </label>
      </div>
      <ul className={styles.a11y} aria-live="polite">
        <li>
          Text on cards: {textOnCard != null ? textOnCard.toFixed(2) : '—'}:1 —{' '}
          <strong>{contrastLabel(textOnCard)}</strong>
        </li>
        <li>
          Accent on cards: {accentOnCard != null ? accentOnCard.toFixed(2) : '—'}:1 —{' '}
          <strong>{contrastLabel(accentOnCard)}</strong> (decorative)
        </li>
      </ul>
    </div>
  );
}
