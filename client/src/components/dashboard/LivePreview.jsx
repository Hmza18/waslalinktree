import { motion } from 'framer-motion';
import ProfilePreview from '../profile/ProfilePreview.jsx';
import styles from './LivePreview.module.css';

export default function LivePreview({ profileData }) {
  const username = profileData?.user?.username || 'username';
  return (
    <motion.div
      className={styles.browserFrame}
      initial={{ opacity: 0, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.24 }}
    >
      <div className={styles.browserBar}>
        <div className={styles.browserDots}>
          <span />
          <span />
          <span />
        </div>
        <div className={styles.addressBar}>wasla.app/u/{username}</div>
      </div>
      <div className={styles.previewSurface}>
        {profileData ? <ProfilePreview profile={profileData} previewMode /> : null}
      </div>
    </motion.div>
  );
}
