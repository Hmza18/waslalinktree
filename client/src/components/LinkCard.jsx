import styles from './LinkCard.module.css';

export default function LinkCard({
  title,
  subtitle,
  href,
  emoji,
  iconBg,
  linkId,
  buttonStyle,
  username,
  slug,
}) {
  const smartHref =
    username && slug
      ? `/api/go/${encodeURIComponent(username)}/${encodeURIComponent(slug)}`
      : href;

  const handleClick = async () => {
    if (linkId && !slug) {
      fetch(`/api/analytics/${linkId}`, { method: 'POST' }).catch(() => {});
    }
  };

  const styleClass = {
    pill: styles.stylePill,
    rounded: styles.styleRounded,
    sharp: styles.styleSharp,
    outline: styles.styleOutline,
  }[buttonStyle] || styles.styleRounded;

  return (
    <a
      href={smartHref}
      className={`${styles.link} ${styleClass}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${title}${subtitle ? ` — ${subtitle}` : ''}`}
      onClick={handleClick}
    >
      <div
        className={styles.iconWrap}
        style={iconBg ? { background: iconBg } : undefined}
        aria-hidden="true"
      >
        {emoji || '🔗'}
      </div>
      <div className={styles.content}>
        <div className={styles.title}>{title}</div>
        {subtitle && <div className={styles.subtitle}>{subtitle}</div>}
      </div>
      <span className={styles.arrow} aria-hidden="true">
        ↗
      </span>
    </a>
  );
}
