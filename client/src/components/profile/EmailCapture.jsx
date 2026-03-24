import { useState } from 'react';
import styles from './EmailCapture.module.css';

export default function EmailCapture({ username }) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setStatus('');
    setLoading(true);
    try {
      const res = await fetch(`/api/subscribers/public/${encodeURIComponent(username)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || 'Could not subscribe');
      setStatus(json.data?.already ? 'You are already on the list.' : 'Check your email to confirm.');
      setEmail('');
    } catch (err) {
      setStatus(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className={styles.wrap} aria-labelledby="email-capture-title">
      <h2 id="email-capture-title" className={styles.title}>
        Stay in the loop
      </h2>
      <form className={styles.form} onSubmit={submit}>
        <input
          type="email"
          className={styles.input}
          placeholder="you@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
          aria-label="Email for updates"
        />
        <button type="submit" className={styles.btn} disabled={loading}>
          {loading ? '…' : 'Subscribe'}
        </button>
      </form>
      {status ? (
        <p className={styles.note} role="status">
          {status}
        </p>
      ) : (
        <p className={styles.privacy}>
          Double opt-in — we only email after you confirm. Unsubscribe anytime.
        </p>
      )}
    </section>
  );
}
