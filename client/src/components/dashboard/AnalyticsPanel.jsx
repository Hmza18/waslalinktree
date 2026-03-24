import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { api } from '../../api/client.js';
import styles from './AnalyticsPanel.module.css';

const RANGES = [
  { id: '7d', label: '7 days' },
  { id: '30d', label: '30 days' },
  { id: '90d', label: '90 days' },
];

export default function AnalyticsPanel() {
  const [range, setRange] = useState('30d');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      const d = await api.get(`/analytics/dashboard/summary?range=${encodeURIComponent(range)}`);
      setData(d);
    } catch (e) {
      setError(e.message || 'Could not load analytics');
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => {
    load();
  }, [load]);

  const maxDay = data?.byDay?.length
    ? Math.max(...data.byDay.map((x) => x.count), 1)
    : 1;

  return (
    <motion.div className={styles.wrap} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>Link analytics</h2>
          <p className={styles.sub}>Clicks through smart links and tracked taps. Fast — logging never blocks your page.</p>
        </div>
        <select
          className={styles.select}
          value={range}
          onChange={(e) => setRange(e.target.value)}
          aria-label="Date range"
        >
          {RANGES.map((r) => (
            <option key={r.id} value={r.id}>
              {r.label}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className={styles.muted}>Loading…</p>
      ) : error ? (
        <p className={styles.err} role="alert">
          {error}
        </p>
      ) : !data ? (
        <p className={styles.muted}>No data</p>
      ) : (
        <>
          <div className={styles.kpis}>
            <div className={styles.kpi}>
              <span className={styles.kpiVal}>{data.totalClicks}</span>
              <span className={styles.kpiLabel}>Total clicks</span>
            </div>
            <div className={styles.kpi}>
              <span className={styles.kpiVal}>{data.uniqueVisitors}</span>
              <span className={styles.kpiLabel}>Unique visitors (cookie)</span>
            </div>
          </div>

          <h3 className={styles.h3}>Clicks over time</h3>
          <div className={styles.chart} role="img" aria-label="Bar chart of clicks by day">
            {data.byDay?.length ? (
              data.byDay.map((row) => (
                <div key={row.date} className={styles.barRow}>
                  <span className={styles.barDate}>{row.date}</span>
                  <div className={styles.barTrack}>
                    <div
                      className={styles.barFill}
                      style={{ width: `${Math.min(100, (row.count / maxDay) * 100)}%` }}
                    />
                  </div>
                  <span className={styles.barCount}>{row.count}</span>
                </div>
              ))
            ) : (
              <p className={styles.muted}>No clicks in this range yet.</p>
            )}
          </div>

          <div className={styles.twoCol}>
            <div>
              <h3 className={styles.h3}>Top referrers</h3>
              <ul className={styles.list}>
                {data.topReferrers?.length ? (
                  data.topReferrers.map((r) => (
                    <li key={r.referrer}>
                      <span className={styles.ref}>{r.referrer}</span>
                      <span className={styles.ct}>{r.count}</span>
                    </li>
                  ))
                ) : (
                  <li className={styles.muted}>No referrer data</li>
                )}
              </ul>
            </div>
            <div>
              <h3 className={styles.h3}>Device</h3>
              <ul className={styles.list}>
                {data.byDevice?.length ? (
                  data.byDevice.map((r) => (
                    <li key={r.device}>
                      <span className={styles.ref}>{r.device}</span>
                      <span className={styles.ct}>{r.count}</span>
                    </li>
                  ))
                ) : (
                  <li className={styles.muted}>No data</li>
                )}
              </ul>
            </div>
          </div>
        </>
      )}
    </motion.div>
  );
}
