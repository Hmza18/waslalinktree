import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api/client.js';
import WaslaLogo from '../components/WaslaLogo.jsx';
import styles from './CheckoutRedirect.module.css';

export default function CheckoutRedirect() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/login?next=/checkout', { replace: true });
      return;
    }
    if (user.is_paid) {
      navigate('/dashboard', { replace: true });
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const { url } = await api.post('/pay/create-checkout-session', {
          clientOrigin: window.location.origin,
        });
        if (!cancelled && url) window.location.assign(url);
      } catch (e) {
        const msg = e.message || '';
        if (
          msg.toLowerCase().includes('already') ||
          msg.toLowerCase().includes('upgraded')
        ) {
          if (!cancelled) navigate('/dashboard', { replace: true });
          return;
        }
        if (!cancelled) setError(msg || 'Could not start checkout.');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [user, navigate]);

  if (!user || user.is_paid) {
    return (
      <div className={styles.page}>
        <p className={styles.sub}>Redirecting…</p>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <motion.div
        className={styles.inner}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <div className={styles.brand}>
          <WaslaLogo />
        </div>
        {error ? (
          <>
            <h1 className={styles.title}>Payment couldn&apos;t start</h1>
            <p className={styles.sub}>{error}</p>
            <Link to="/dashboard" className={styles.link}>
              Back to dashboard
            </Link>
          </>
        ) : (
          <>
            <h1 className={styles.title}>Taking you to Stripe…</h1>
            <p className={styles.sub}>
              Secure checkout for your $8.99 Wasla unlock. You’ll return here when you’re done.
            </p>
          </>
        )}
      </motion.div>
    </div>
  );
}
