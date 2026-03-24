import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { api } from '../../api/client.js';
import styles from './SubscribersPanel.module.css';

export default function SubscribersPanel() {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      const d = await api.get('/subscribers');
      setRows(d.subscribers || []);
    } catch (e) {
      setError(e.message || 'Failed to load');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const exportCsv = async () => {
    const token = localStorage.getItem('link_bio_token');
    try {
      const res = await fetch('/api/subscribers/export.csv', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error('Export failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'wasla-subscribers.csv';
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setError(e.message || 'Export failed');
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Remove this subscriber?')) return;
    try {
      await api.delete(`/subscribers/${id}`);
      setRows((prev) => prev.filter((r) => r.id !== id));
    } catch (e) {
      setError(e.message || 'Delete failed');
    }
  };

  return (
    <motion.div className={styles.wrap} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>Email subscribers</h2>
          <p className={styles.sub}>
            Double opt-in list from your page. Export CSV for newsletters. Enable capture under Profile → Email capture.
          </p>
        </div>
        <button type="button" className={styles.exportBtn} onClick={exportCsv}>
          Export CSV
        </button>
      </div>

      {error ? (
        <p className={styles.err} role="alert">
          {error}
        </p>
      ) : null}

      {loading ? (
        <p className={styles.muted}>Loading…</p>
      ) : rows.length === 0 ? (
        <div className={styles.empty}>
          <span aria-hidden="true">✉</span>
          <p>No subscribers yet.</p>
        </div>
      ) : (
        <ul className={styles.list}>
          {rows.map((r) => (
            <li key={r.id} className={styles.row}>
              <div>
                <div className={styles.email}>{r.email}</div>
                <div className={styles.meta}>
                  {r.verified_at ? (
                    <span className={styles.ok}>Verified {r.verified_at}</span>
                  ) : (
                    <span className={styles.pending}>Pending confirmation</span>
                  )}
                  <span className={styles.metaSep}>·</span>
                  <span>Joined {r.created_at}</span>
                </div>
              </div>
              <button type="button" className={styles.del} onClick={() => remove(r.id)} aria-label="Remove subscriber">
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </motion.div>
  );
}
