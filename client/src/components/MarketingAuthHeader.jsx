import { Link } from 'react-router-dom';
import { useAppTheme } from '../hooks/useAppTheme.js';
import styles from './MarketingAuthHeader.module.css';

export default function MarketingAuthHeader() {
  const { theme } = useAppTheme();

  return (
    <header className={styles.header}>
      <div className={styles.navBar} data-theme={theme}>
        <Link to="/" className={styles.backLink}>
          ← Back to home
        </Link>
        <Link to="/" className={styles.wordmark} aria-label="Wasla home">
          Wasla
        </Link>
      </div>
    </header>
  );
}
