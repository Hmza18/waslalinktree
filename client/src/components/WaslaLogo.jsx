import styles from './WaslaLogo.module.css';

export default function WaslaLogo({ variant = 'default', className = '' }) {
  return (
    <span className={`${styles.wordmark} ${styles[variant]} ${className}`.trim()} aria-label="Wasla">
      Wasla
    </span>
  );
}
