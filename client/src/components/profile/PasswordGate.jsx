import { useState } from 'react';
import styles from './PasswordGate.module.css';

export default function PasswordGate({ username, onUnlocked }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`/api/profile/${encodeURIComponent(username)}/unlock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || 'Incorrect password');
      const token = json.data?.unlockToken;
      if (!token) throw new Error('No unlock token');
      onUnlocked(token);
    } catch (err) {
      setError(err.message || 'Could not unlock');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.card}>
        <h1 className={styles.title}>This page is private</h1>
        <p className={styles.sub}>Enter the password to view links and content.</p>
        <form onSubmit={submit} className={styles.form}>
          <input
            type="password"
            className={styles.input}
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            aria-label="Page password"
          />
          <button type="submit" className={styles.btn} disabled={loading}>
            {loading ? 'Unlocking…' : 'Unlock'}
          </button>
        </form>
        {error ? (
          <p className={styles.err} role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </div>
  );
}
