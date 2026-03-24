import styles from './ProjectCard.module.css';

export default function ProjectCard({ title, description, url, tags = [] }) {
  return (
    <div className={styles.card}>
      <a
        href={url}
        className={styles.titleLink}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${title} — open project`}
      >
        {title}
        {url && <span className={styles.titleArrow} aria-hidden="true">↗</span>}
      </a>
      {description && (
        <p className={styles.description}>{description}</p>
      )}
      {tags.length > 0 && (
        <div className={styles.tags}>
          {tags.map(tag => (
            <span key={tag} className={styles.tag}>{tag}</span>
          ))}
        </div>
      )}
    </div>
  );
}
