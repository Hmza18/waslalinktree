import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { safeNextPath } from '../utils/safeNextPath.js';
import MarketingAuthHeader from '../components/MarketingAuthHeader.jsx';
import { useAppTheme } from '../hooks/useAppTheme.js';
import styles from './AuthPages.module.css';

export default function Signup() {
  const { theme } = useAppTheme();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const next = safeNextPath(searchParams.get('next'));

  useEffect(() => {
    const raw = searchParams.get('username') || searchParams.get('u');
    if (!raw) return;
    const cleaned = raw.toLowerCase().replace(/[^a-z0-9_-]/g, '');
    if (cleaned) setUsername(cleaned);
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await api.post('/auth/signup', {
        username: username.toLowerCase().trim(),
        email,
        password,
      });
      login(data.token, data.user);
      navigate(next || '/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Failed to create account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page} data-theme={theme}>
      <MarketingAuthHeader />
      <motion.main
        className={styles.main}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
      >
        <div className={styles.card}>
          <h1 className={styles.title}>Create your Wasla page</h1>
          <p className={styles.subtitle}>One beautiful page for your links and projects</p>

          <form className={styles.form} onSubmit={handleSubmit} noValidate>
            {error && (
              <div className={styles.error} role="alert">
                <span aria-hidden="true">⚠</span>
                {error}
              </div>
            )}

            <div className={styles.field}>
              <label htmlFor="username" className={styles.label}>Username</label>
              <input
                id="username"
                type="text"
                className={styles.input}
                placeholder="yourname"
                value={username}
                onChange={(e) => setUsername(e.target.value.toLowerCase())}
                required
                autoComplete="username"
                autoFocus
                pattern="[a-z0-9_\-]+"
                minLength={3}
                maxLength={30}
              />
              <span className={styles.hint}>Lowercase letters, numbers, hyphens only · Your page: /u/{username || 'yourname'}</span>
            </div>

            <div className={styles.field}>
              <label htmlFor="email" className={styles.label}>Email</label>
              <input
                id="email"
                type="email"
                className={styles.input}
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="password" className={styles.label}>Password</label>
              <input
                id="password"
                type="password"
                className={styles.input}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="new-password"
                minLength={8}
              />
              <span className={styles.hint}>Minimum 8 characters</span>
            </div>

            <button
              type="submit"
              className={styles.submitBtn}
              disabled={loading}
            >
              {loading ? 'Creating account…' : 'Create account'}
            </button>
          </form>

          <p className={styles.footer}>
            Already have an account?{' '}
            <Link
              to={next ? `/login?next=${encodeURIComponent(next)}` : '/login'}
              className={styles.footerLink}
            >
              Log in
            </Link>
          </p>
        </div>
      </motion.main>
    </div>
  );
}
