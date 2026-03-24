import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import styles from './FeaturedStrip.module.css';

function useCountdown(endIso) {
  const [left, setLeft] = useState(null);
  useEffect(() => {
    if (!endIso) {
      setLeft(null);
      return undefined;
    }
    const end = new Date(endIso).getTime();
    const tick = () => {
      const d = Math.max(0, end - Date.now());
      setLeft(d);
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [endIso]);
  if (left == null) return null;
  if (left <= 0) return 'Ended';
  const s = Math.floor(left / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${h}h ${m}m ${sec}s`;
}

export default function FeaturedStrip({ block }) {
  const cd = useCountdown(block?.enabled ? block.countdownEnd : null);
  if (!block?.enabled) return null;

  return (
    <motion.div
      className={styles.strip}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className={styles.inner}>
        <div>
          {block.headline ? <h2 className={styles.headline}>{block.headline}</h2> : null}
          {block.subheadline ? <p className={styles.sub}>{block.subheadline}</p> : null}
        </div>
        <div className={styles.right}>
          {cd ? <span className={styles.timer}>{cd}</span> : null}
          {block.ctaLabel && block.ctaUrl ? (
            <a
              className={styles.cta}
              href={block.ctaUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              {block.ctaLabel}
            </a>
          ) : null}
        </div>
      </div>
    </motion.div>
  );
}
