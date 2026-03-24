import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import WaslaLogo from '../components/WaslaLogo.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { DEMO_PROFILE_PATH } from '../config.js';
import styles from './Landing.module.css';

const features = [
  {
    icon: '🎨',
    title: 'Beautiful profiles',
    desc: 'Customize your page with themes, colors, and your own branding',
  },
  {
    icon: '🔗',
    title: 'All your links',
    desc: 'Add unlimited links, social icons, and project cards to your page',
  },
  {
    icon: '💬',
    title: 'Contact form',
    desc: 'Visitors can send you messages right from your profile page',
  },
  {
    icon: '🚀',
    title: 'Fast & mobile-first',
    desc: 'Lightning fast pages that look great on any device',
  },
  {
    icon: '🔒',
    title: 'Your own URL',
    desc: 'Share your unique /u/username link anywhere',
  },
  {
    icon: '✦',
    title: 'One-time payment',
    desc: 'Pay once, use forever. No monthly fees or hidden charges',
  },
];

const pricingFeatures = [
  'Unlimited links',
  'Project showcase',
  'Contact form',
  'Custom themes',
  'Lifetime access',
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.14 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 28, filter: 'blur(6px)' },
  visible: {
    opacity: 1, y: 0, filter: 'blur(0px)',
    transition: { type: 'spring', stiffness: 240, damping: 26 },
  },
};

const sectionVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 200, damping: 28 } },
};

export default function Landing() {
  const { user } = useAuth();
  const handleOpenCheckout = () => {
    window.location.assign('/checkout');
  };

  return (
    <div className={styles.page}>
      {/* Hero */}
      <section style={{ display: 'flex', justifyContent: 'center' }}>
        <motion.div
          className={styles.hero}
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
            <motion.div variants={itemVariants}>
            <WaslaLogo variant="lg" />
          </motion.div>
          <motion.h1 className={styles.heroHeadline} variants={itemVariants}>
            Your link.{'\n'}
            <span className={styles.gradientText}>Your world.</span>
          </motion.h1>
          <motion.p className={styles.heroSub} variants={itemVariants}>
            One beautiful page for everything you create. Customizable, fast, and yours.
          </motion.p>
          <motion.div className={styles.ctaRow} variants={itemVariants}>
            <Link to="/signup" className={styles.btnPrimary}>
              Get started free
            </Link>
            <Link to={DEMO_PROFILE_PATH} className={styles.btnGhost}>
              See example
            </Link>
          </motion.div>
          <motion.div className={styles.badge} variants={itemVariants}>
            ✦ One page. One price. $9 forever.
          </motion.div>
        </motion.div>
      </section>

      {/* Features */}
      <motion.section
        className={styles.featuresSection}
        variants={sectionVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-80px' }}
      >
        <h2 className={styles.sectionTitle}>Everything you need</h2>
        <div className={styles.featuresGrid}>
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              className={styles.featureCard}
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.5, delay: i * 0.08, ease: 'easeOut' }}
            >
              <span className={styles.featureIcon}>{f.icon}</span>
              <h3 className={styles.featureTitle}>{f.title}</h3>
              <p className={styles.featureDesc}>{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* Pricing */}
      <motion.section
        className={styles.pricingSection}
        variants={sectionVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-80px' }}
      >
        <motion.div
          className={styles.pricingCard}
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        >
          <p className={styles.pricingTitle}>Unlock Wasla</p>
          <div className={styles.price}>$9</div>
          <p className={styles.priceLabel}>One-time payment · lifetime access</p>
          <ul className={styles.featureList}>
            {pricingFeatures.map((feat) => (
              <li key={feat}>
                <span className={styles.checkmark}>✓</span>
                {feat}
              </li>
            ))}
          </ul>
          {user?.is_paid ? (
            <Link to="/dashboard" className={styles.pricingBtn}>
              Go to dashboard →
            </Link>
          ) : (
            <>
              <button
                type="button"
                className={styles.pricingBtn}
                aria-label="Pay $9 with Stripe to unlock your Wasla page"
                onClick={handleOpenCheckout}
              >
                Pay $9 with Stripe →
              </button>
              <p className={styles.pricingNote}>
                You’ll finish on Stripe’s secure checkout, then return to Wasla.
              </p>
            </>
          )}
        </motion.div>
      </motion.section>

      {/* Footer */}
      <footer className={styles.footer}>
        <p className={styles.footerBrand}>
          Made with <span><WaslaLogo /></span>
        </p>
        <div className={styles.footerLinks}>
          <Link to="/privacy" className={styles.footerLink}>Privacy</Link>
          <Link to="/terms" className={styles.footerLink}>Terms</Link>
        </div>
      </footer>
    </div>
  );
}
