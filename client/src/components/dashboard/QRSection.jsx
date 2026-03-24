import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import QRCode from 'qrcode';
import styles from './QRSection.module.css';

export default function QRSection({ username }) {
  const canvasRef = useRef(null);
  const [dataUrl, setDataUrl] = useState('');
  const profileUrl = `${window.location.origin}/u/${username}`;

  useEffect(() => {
    if (!username) return;
    QRCode.toDataURL(profileUrl, {
      width: 280,
      margin: 2,
      color: { dark: '#1C1410', light: '#FAF7F2' },
    }).then(url => setDataUrl(url));
  }, [username, profileUrl]);

  const handleDownload = () => {
    if (!dataUrl) return;
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `wasla-qr-${username}.png`;
    a.click();
  };

  return (
    <motion.div
      className={styles.section}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <h2 className={styles.title}>My QR Code</h2>
      <p className={styles.subtitle}>
        Share your QR code anywhere — scans go straight to your Wasla page.
      </p>
      <div className={styles.qrWrap}>
        {dataUrl ? (
          <img src={dataUrl} alt={`QR code for ${profileUrl}`} className={styles.qrImage} />
        ) : (
          <div className={styles.qrPlaceholder}>Generating…</div>
        )}
      </div>
      <p className={styles.urlLabel}>{profileUrl}</p>
      <button
        type="button"
        className={styles.downloadBtn}
        onClick={handleDownload}
        disabled={!dataUrl}
      >
        ↓ Download PNG
      </button>
    </motion.div>
  );
}
