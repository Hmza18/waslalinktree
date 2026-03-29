import { useState } from 'react';
import { motion } from 'framer-motion';
import { api } from '../../api/client.js';
import styles from './UpgradeBanner.module.css';

export default function UpgradeBanner({ onUpgrade }) {
  const [dismissed, setDismissed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (dismissed) return null;

  const handleUpgrade = async () => {
    setLoading(true);
    setError('');
    try {
      const { url } = await api.post('/pay/create-checkout-session', {
        clientOrigin: window.location.origin,
      });
      if (url) window.location.assign(url);
    } catch (err) {
      setError(err.message || 'Payment failed. Please try again.');
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20, height: 0 }}
      animate={{ opacity: 1, y: 0, height: 'auto' }}
      exit={{ opacity: 0, y: -20, height: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    >
      <div className={styles.banner} role="banner">
        <span className={styles.icon} aria-hidden="true">✦</span>
        <span className={styles.text}>
          {error
            ? `⚠ ${error}`
            : 'Unlock your Wasla page — one-time $8.99 (Stripe checkout)'}
        </span>
        <button
          type="button"
          className={styles.upgradeBtn}
          onClick={handleUpgrade}
          disabled={loading}
          aria-label="Pay $8.99 on Stripe to unlock Wasla"
        >
          {loading ? 'Opening Stripe…' : 'Pay $8.99 — Stripe'}
        </button>
        <button
          type="button"
          className={styles.dismissBtn}
          onClick={() => setDismissed(true)}
          aria-label="Dismiss upgrade banner"
          title="Dismiss"
        >
          ✕
        </button>
      </div>
    </motion.div>
  );
}
