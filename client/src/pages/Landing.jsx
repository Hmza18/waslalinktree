import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import WaslaLogo from '../components/WaslaLogo.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useAppTheme } from '../hooks/useAppTheme.js';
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

const faqItems = [
  {
    q: 'What is Wasla?',
    a: 'Wasla is a single “link in bio” page for your links, social profiles, projects, and a contact form—so people find everything you share in one place.',
  },
  {
    q: 'How much does it cost?',
    a: 'A one-time payment of $8.99 unlocks your page for life. No monthly subscription and no surprise fees.',
  },
  {
    q: 'Do I need a card to create an account?',
    a: 'No. You can sign up with email and explore the dashboard. You only pay when you’re ready to unlock your public page.',
  },
  {
    q: 'How does checkout work?',
    a: 'Payments run through Stripe’s secure checkout. After you pay, you’re returned to Wasla and your unlock is applied to your account.',
  },
  {
    q: 'What URL will my page use?',
    a: 'You pick a username when you sign up. Your public profile lives at /u/yourname—easy to paste in your Instagram, TikTok, or email signature.',
  },
  {
    q: 'Can I customize how my page looks?',
    a: 'Yes. You can choose themes and colors so your page matches your brand or vibe.',
  },
  {
    q: 'Will my page work on phones?',
    a: 'Yes. Profiles are built mobile-first so they load quickly and read clearly on any screen size.',
  },
  {
    q: 'Who can I contact if something breaks?',
    a: 'Use the contact options in your dashboard or reach out through the channels listed on your account—we’re here to help.',
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring', stiffness: 260, damping: 28 },
  },
};

const sectionVariants = {
  hidden: { opacity: 0, y: 32 },
  visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 200, damping: 28 } },
};

export default function Landing() {
  const { user } = useAuth();
  const { theme, toggle } = useAppTheme();
  const navigate = useNavigate();
  const [handle, setHandle] = useState('');
  const [openFaqIndex, setOpenFaqIndex] = useState(null);

  const handlePrefix = useMemo(() => {
    if (typeof window === 'undefined') return '/u/';
    try {
      const { host, protocol } = window.location;
      const base = host ? `${protocol}//${host}` : '';
      return `${base}/u/`;
    } catch {
      return '/u/';
    }
  }, []);

  const handleOpenCheckout = () => {
    window.location.assign('/checkout');
  };

  const onClaimUsername = (e) => {
    e.preventDefault();
    const q = handle.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
    if (q.length >= 3) {
      navigate(`/signup?username=${encodeURIComponent(q)}`);
      return;
    }
    navigate('/signup');
  };

  return (
    <div className={styles.page} data-theme={theme}>
      <header className={styles.header}>
        <div className={styles.navPill}>
          <Link to="/" className={styles.navBrand} aria-label="Wasla home">
            <span className={styles.navWordmark}>Wasla</span>
          </Link>
          <nav className={styles.navLinks} aria-label="Marketing">
            <a href="#features" className={styles.navLink}>
              Features
            </a>
            <a href="#pricing" className={styles.navLink}>
              Pricing
            </a>
            <a href="#faq" className={styles.navLink}>
              FAQ
            </a>
            <Link to={DEMO_PROFILE_PATH} className={styles.navLink}>
              Example
            </Link>
            <Link to="/privacy" className={styles.navLink}>
              Privacy
            </Link>
            <Link to="/terms" className={styles.navLink}>
              Terms
            </Link>
          </nav>
          <div className={styles.navActions}>
            <button
              type="button"
              className={styles.themeToggleBtn}
              onClick={toggle}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode (dashboard and app)`}
            >
              {theme === 'light' ? '🌙' : '☀️'}
            </button>
            {user ? (
              <Link to="/dashboard" className={styles.btnSignUp}>
                Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className={styles.btnLogIn}>
                  Log in
                </Link>
                <Link to="/signup" className={styles.btnSignUp}>
                  Sign up free
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <section className={styles.heroSection}>
        <motion.div
          className={styles.heroGrid}
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <div className={styles.heroCopy}>
            <motion.h1 className={styles.heroHeadline} variants={itemVariants}>
              A link in bio built for you.
            </motion.h1>
            <motion.p className={styles.heroSub} variants={itemVariants}>
              One beautiful page for everything you create—links, projects, and contact. Join creators who
              share a single URL everywhere they show up online.
            </motion.p>
            <motion.form className={styles.claimForm} variants={itemVariants} onSubmit={onClaimUsername}>
              <div className={styles.inputGroup}>
                <span className={styles.inputPrefix} aria-hidden="true">
                  {handlePrefix}
                </span>
                <input
                  type="text"
                  className={styles.handleInput}
                  placeholder="yourname"
                  value={handle}
                  onChange={(e) => setHandle(e.target.value.toLowerCase())}
                  autoComplete="username"
                  maxLength={30}
                  aria-label="Choose your profile path"
                />
              </div>
              <button type="submit" className={styles.btnGetStarted}>
                Get started for free
              </button>
            </motion.form>
          </div>

          <motion.div className={styles.heroVisuals} variants={itemVariants}>
            <figure className={styles.visualCard}>
              <div className={`${styles.visualFrame} ${styles.visualTop}`}>
                <div className={styles.visualTopScene}>
                  <span className={styles.visualBrand}>studio</span>
                  <div className={styles.visualFigures} />
                </div>
              </div>
              <figcaption className={styles.visualCaption}>Creators on Wasla</figcaption>
            </figure>
            <figure className={styles.visualCard}>
              <div className={`${styles.visualFrame} ${styles.visualBottom}`}>
                <div className={styles.curtain} />
                <div className={styles.phoneMock}>
                  <div className={styles.phoneScreen}>
                    <div className={styles.phoneHeader} />
                    <div className={styles.phoneLink} />
                    <div className={styles.phoneLink} />
                    <div className={styles.phoneLinkShort} />
                  </div>
                </div>
              </div>
              <figcaption className={styles.visualCaption}>Your page on every device</figcaption>
            </figure>
          </motion.div>
        </motion.div>
      </section>

      <motion.section
        id="features"
        className={styles.featuresSection}
        variants={sectionVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-80px' }}
      >
        <motion.h2
          className={styles.sectionTitle}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ type: 'spring', stiffness: 140, damping: 24 }}
        >
          Everything you need
        </motion.h2>
        <div className={styles.featuresGrid}>
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              className={styles.featureGlowShell}
              initial={{ opacity: 0, y: 44, scale: 0.94 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ type: 'spring', stiffness: 110, damping: 20, delay: i * 0.07 }}
            >
              <div className={styles.featureGlowAura} aria-hidden="true" />
              <motion.div
                className={styles.featureCard}
                whileHover={{ y: -6 }}
                transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              >
                <span className={styles.featureIcon}>{f.icon}</span>
                <h3 className={styles.featureTitle}>{f.title}</h3>
                <p className={styles.featureDesc}>{f.desc}</p>
              </motion.div>
            </motion.div>
          ))}
        </div>
      </motion.section>

      <motion.section
        id="pricing"
        className={styles.pricingSection}
        variants={sectionVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-80px' }}
      >
        <motion.div
          className={styles.pricingGlowShell}
          initial={{ opacity: 0, y: 48, scale: 0.94 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
        >
          <div className={styles.pricingGlowAura} aria-hidden="true" />
          <motion.div
            className={styles.pricingCard}
            whileHover={{ y: -6 }}
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
          >
            <p className={styles.pricingTitle}>Unlock Wasla</p>
            <div className={styles.priceBlock} aria-label="8 dollars and 99 cents">
              <span className={styles.priceCurrency}>$</span>
              <span className={styles.priceDollars}>8</span>
              <span className={styles.priceCents}>.99</span>
            </div>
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
                  aria-label="Pay $8.99 with Stripe to unlock your Wasla page"
                  onClick={handleOpenCheckout}
                >
                  Pay $8.99
                </button>
                <p className={styles.pricingNote}>
                  You’ll finish on Stripe’s secure checkout, then return to Wasla.
                </p>
              </>
            )}
          </motion.div>
        </motion.div>
      </motion.section>

      <motion.section
        id="faq"
        className={styles.faqSection}
        variants={sectionVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-80px' }}
      >
        <motion.h2
          className={styles.faqSectionTitle}
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ type: 'spring', stiffness: 140, damping: 24 }}
        >
          Questions &amp; answers
        </motion.h2>
        <motion.div
          className={styles.faqGlowShell}
          initial={{ opacity: 0, y: 40, scale: 0.97 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ type: 'spring', stiffness: 100, damping: 22 }}
        >
          <div className={styles.faqGlowAura} aria-hidden="true" />
          <div className={styles.faqInner}>
            <ul className={styles.faqList} role="list">
              {faqItems.map((item, i) => {
                const isOpen = openFaqIndex === i;
                const panelId = `faq-panel-${i}`;
                const triggerId = `faq-trigger-${i}`;
                return (
                  <li key={item.q} className={styles.faqItem}>
                    <button
                      type="button"
                      id={triggerId}
                      className={styles.faqTrigger}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenFaqIndex(isOpen ? null : i)}
                    >
                      <span className={styles.faqQuestionText}>{item.q}</span>
                      <span className={`${styles.faqChevron} ${isOpen ? styles.faqChevronOpen : ''}`} aria-hidden="true" />
                    </button>
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={triggerId}
                      className={`${styles.faqAnswerWrap} ${isOpen ? styles.faqAnswerWrapOpen : ''}`}
                    >
                      <div className={styles.faqAnswerInner}>
                        <p className={styles.faqAnswer}>{item.a}</p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </motion.div>
      </motion.section>

      <footer className={styles.footer}>
        <p className={styles.footerBrand}>
          Made with <WaslaLogo className={styles.footerWordmark} />
        </p>
        <div className={styles.footerLinks}>
          <Link to="/privacy" className={styles.footerLink}>
            Privacy
          </Link>
          <Link to="/terms" className={styles.footerLink}>
            Terms
          </Link>
        </div>
      </footer>
    </div>
  );
}
