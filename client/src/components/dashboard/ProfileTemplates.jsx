import { motion } from 'framer-motion';
import {
  PROFILE_TEMPLATES,
  applyProfileTemplate,
  templateMatchesUser,
} from '../../data/profileTemplates.js';
import styles from './ProfileTemplates.module.css';

function TemplatePreview({ template }) {
  const p = template.preview;
  if (p.layout === 'split') {
    return (
      <div className={styles.previewSplit} aria-hidden="true">
        <div className={styles.previewSplitTop} style={{ background: p.top }} />
        <div className={styles.previewSplitBottom} style={{ background: p.bottom }}>
          <span className={styles.previewPill} style={{ background: p.bar }} />
          <span className={styles.previewPillShort} style={{ background: `${p.bar}99` }} />
        </div>
      </div>
    );
  }
  if (p.layout === 'minimal') {
    return (
      <div className={styles.previewMinimal} style={{ background: p.bottom }} aria-hidden="true">
        <span className={styles.previewDot} style={{ background: p.bar }} />
        <span className={styles.previewLine} style={{ background: p.bar }} />
      </div>
    );
  }
  return (
    <div className={styles.previewStacked} style={{ background: `linear-gradient(165deg, ${p.top} 0%, ${p.bottom} 55%)` }} aria-hidden="true">
      <span className={styles.previewPillWide} style={{ background: p.bar }} />
      <span className={styles.previewPillWide} style={{ background: `${p.bar}cc`, opacity: 0.9 }} />
    </div>
  );
}

export default function ProfileTemplates({ user, onFieldChange }) {
  return (
    <motion.div
      className={styles.wrap}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25 }}
    >
      <h2 className={styles.title}>Templates</h2>
      <p className={styles.subtitle}>
        Start from a full look — colors, layout, fonts, and button shape. You can still tweak everything
        after.
      </p>
      <div className={styles.grid}>
        {PROFILE_TEMPLATES.map((template) => {
          const active = templateMatchesUser(user, template);
          return (
            <button
              key={template.id}
              type="button"
              className={`${styles.card} ${active ? styles.cardActive : ''}`}
              onClick={() => applyProfileTemplate(template, onFieldChange)}
              aria-pressed={active}
              aria-label={`Apply ${template.label} template`}
            >
              <div className={styles.previewShell}>
                <TemplatePreview template={template} />
              </div>
              <span className={styles.label}>{template.label}</span>
              <span className={styles.desc}>{template.description}</span>
              {active && (
                <span className={styles.check} aria-hidden="true">
                  ✓
                </span>
              )}
            </button>
          );
        })}
      </div>
    </motion.div>
  );
}
