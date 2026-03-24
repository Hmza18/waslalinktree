import styles from './WaslaLogo.module.css';

export default function WaslaLogo({ variant = 'default' }) {
  return (
    <span className={`${styles.wordmark} ${styles[variant]}`} aria-label="Wasla">
      Wasla
    </span>
  );
}
