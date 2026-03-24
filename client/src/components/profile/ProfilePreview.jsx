import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import LinkCard from '../LinkCard.jsx';
import SocialIcon from '../SocialIcon.jsx';
import ProjectCard from '../ProjectCard.jsx';
import ContactForm from '../ContactForm.jsx';
import FeaturedStrip from './FeaturedStrip.jsx';
import EmailCapture from './EmailCapture.jsx';
import styles from '../../pages/PublicProfile.module.css';

const DEFAULT_SECTION_ORDER = ['featured', 'links', 'projects', 'socials', 'contact'];

function getSectionOrder(sectionOrderJson) {
  if (Array.isArray(sectionOrderJson) && sectionOrderJson.includes('links')) {
    return sectionOrderJson;
  }
  return DEFAULT_SECTION_ORDER;
}

function getInitials(name) {
  if (!name) return '?';
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function toEmbedSpotifyUrl(url) {
  if (!url || !url.includes('open.spotify.com/')) return '';
  return url.replace('open.spotify.com', 'open.spotify.com/embed');
}

const themeMap = { light: 'Sahara', dark: 'Midnight' };

const FONT_LINKS = {
  dm: 'https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,400;0,600;1,400&family=DM+Serif+Display:ital@0;1&display=swap',
  fraunces:
    'https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,400;0,700&family=Fraunces:ital,opsz,wght@0,400;0,600;1,400&display=swap',
};

const FONT_STACK = {
  default: undefined,
  dm: '"DM Sans", system-ui, sans-serif',
  fraunces: '"Fraunces", "DM Sans", Georgia, serif',
};

export default function ProfilePreview({ profile, disableContact = false, previewMode = false }) {
  const { user = {}, links = [], projects = [] } = profile || {};
  const [avatarBroken, setAvatarBroken] = useState(false);

  const rawTheme = user?.theme;
  const activeTheme = themeMap[rawTheme] || rawTheme || 'Sahara';
  const isCustom = rawTheme === 'Custom' && user?.custom_theme_json;
  const spotifyEmbedUrl = toEmbedSpotifyUrl(user?.spotify_url);
  const fontPair = user?.font_pair || 'default';
  const fontHref = FONT_LINKS[fontPair];
  const fontFamily = FONT_STACK[fontPair];

  const layoutVariant = user?.layout_variant || 'stacked';
  const sectionOrder = getSectionOrder(user?.section_order_json);
  const showProjects = user?.show_projects !== false;
  const showSocials = user?.show_socials !== false;
  const showContact = user?.show_contact !== false;

  const customVars =
    isCustom && user.custom_theme_json
      ? {
          '--bg': user.custom_theme_json.bg,
          '--bg-2': user.custom_theme_json.card,
          '--card': user.custom_theme_json.card,
          '--text': user.custom_theme_json.text,
          '--text-2': `${user.custom_theme_json.text}99`,
          '--accent': user.custom_theme_json.accent,
          '--accent-hover': user.custom_theme_json.accent,
          '--border': `${user.custom_theme_json.accent}44`,
        }
      : undefined;

  useEffect(() => {
    setAvatarBroken(false);
  }, [user?.avatar_url]);

  useEffect(() => {
    if (previewMode || !fontHref) return undefined;
    const id = `wasla-font-${fontPair}`;
    if (document.getElementById(id)) return undefined;
    const link = document.createElement('link');
    link.id = id;
    link.rel = 'stylesheet';
    link.href = fontHref;
    document.head.appendChild(link);
    return () => {
      /* keep font for other routes */
    };
  }, [fontHref, fontPair, previewMode]);

  const socialLinks = [
    { icon: 'twitter', label: 'Twitter / X', href: user?.social_twitter },
    { icon: 'github', label: 'GitHub', href: user?.social_github },
    { icon: 'linkedin', label: 'LinkedIn', href: user?.social_linkedin },
    { icon: 'instagram', label: 'Instagram', href: user?.social_instagram },
  ].filter((s) => s.href);

  const featured = user?.featured_block_json;
  const showBranding = !(user?.is_paid && user?.hide_branding);

  const renderSection = (sectionId, baseDelay) => {
    switch (sectionId) {
      case 'featured':
        return featured?.enabled ? (
          <motion.div
            key="featured"
            initial={previewMode ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: baseDelay }}
          >
            <FeaturedStrip block={featured} />
          </motion.div>
        ) : null;

      case 'links':
        return links.length > 0 ? (
          <motion.div
            key="links"
            className={styles.linksSection}
            initial={previewMode ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: baseDelay }}
          >
            {links.map((link, i) => (
              <motion.div
                key={link.id}
                initial={previewMode ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: baseDelay + i * 0.06 }}
              >
                {link.section_label && (
                  <div className={styles.sectionDivider}>
                    <span className={styles.sectionDividerLabel}>{link.section_label}</span>
                    <span className={styles.sectionDividerLine} />
                  </div>
                )}
                <LinkCard
                  title={link.title}
                  subtitle={link.subtitle}
                  href={link.url}
                  emoji={link.emoji}
                  iconBg={link.icon_bg}
                  linkId={link.id}
                  buttonStyle={user.button_style || 'rounded'}
                  username={user.username}
                  slug={link.slug}
                />
              </motion.div>
            ))}
          </motion.div>
        ) : null;

      case 'projects':
        return showProjects && projects.length > 0 ? (
          <motion.div
            key="projects"
            className={styles.projectsSection}
            initial={previewMode ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: baseDelay }}
          >
            <h2 className={styles.sectionTitle}>Projects</h2>
            <div className={styles.projectsGrid}>
              {projects.map((project, i) => (
                <motion.div
                  key={project.id}
                  initial={previewMode ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: baseDelay + i * 0.06 }}
                >
                  <ProjectCard
                    title={project.title}
                    description={project.description}
                    url={project.url}
                    tags={project.tags || []}
                  />
                </motion.div>
              ))}
            </div>
          </motion.div>
        ) : null;

      case 'socials':
        return showSocials && socialLinks.length > 0 && layoutVariant !== 'stacked' ? (
          <motion.div
            key="socials"
            className={styles.socialRowSection}
            initial={previewMode ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: baseDelay }}
          >
            {socialLinks.map((s) => (
              <SocialIcon key={s.icon} icon={s.icon} label={s.label} href={s.href} />
            ))}
          </motion.div>
        ) : null;

      case 'contact':
        return showContact && !disableContact ? (
          <motion.div
            key="contact"
            className={styles.contactSection}
            initial={previewMode ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: baseDelay }}
          >
            <h2 className={styles.sectionTitle}>Get in touch</h2>
            <ContactForm username={user?.username} />
          </motion.div>
        ) : null;

      default:
        return null;
    }
  };

  const avatarSection = (
    <motion.div
      className={styles.avatarSection}
      initial={previewMode ? false : { opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.05 }}
    >
      <div className={styles.avatarWrap}>
        {user?.avatar_url && !avatarBroken ? (
          <img
            src={user.avatar_url}
            alt={`${user.name || user.username}'s avatar`}
            className={styles.avatar}
            onError={(event) => {
              event.preventDefault();
              setAvatarBroken(true);
            }}
          />
        ) : (
          <div className={styles.avatarInitials} aria-label={`${user?.name || user.username} avatar`}>
            {getInitials(user?.name || user?.username)}
          </div>
        )}
        <div className={styles.onlineDot} aria-hidden="true" />
      </div>

      <h1 className={styles.username}>@{user?.username}</h1>
      {user?.bio && <p className={styles.bio}>{user.bio}</p>}

      {showSocials && socialLinks.length > 0 && (
        <div className={styles.socialRow}>
          {socialLinks.map((s) => (
            <SocialIcon key={s.icon} icon={s.icon} label={s.label} href={s.href} />
          ))}
        </div>
      )}
    </motion.div>
  );

  return (
    <div
      className={styles.pageWrapper}
      data-theme={isCustom ? undefined : activeTheme}
      data-layout={layoutVariant}
      style={{
        ...customVars,
        ...(fontFamily ? { fontFamily } : {}),
      }}
    >
      <motion.div
        className={styles.container}
        data-layout={layoutVariant}
        initial={previewMode ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
      >
        {layoutVariant === 'split' ? (
          <>
            <div className={styles.sidebarArea}>
              {user?.announcement && (
                <div className={styles.announcement}>{user.announcement}</div>
              )}
              {avatarSection}
              {spotifyEmbedUrl && (
                <motion.div
                  initial={previewMode ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.1 }}
                >
                  <iframe
                    src={spotifyEmbedUrl}
                    width="100%"
                    height="152"
                    frameBorder="0"
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                    title="Spotify Player"
                    className={styles.spotify}
                  />
                </motion.div>
              )}
            </div>
            <div className={styles.mainArea}>
              {sectionOrder.map((id, i) => renderSection(id, 0.1 + i * 0.05))}
              {!previewMode && user?.email_capture_enabled && user?.username ? (
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.38 }}
                >
                  <EmailCapture username={user.username} />
                </motion.div>
              ) : null}
              {!previewMode && user.profile_views > 0 && (
                <p className={styles.viewCount}>👁 {user.profile_views} people visited this page</p>
              )}
            </div>
          </>
        ) : (
          <>
            {user?.announcement && <div className={styles.announcement}>{user.announcement}</div>}
            {avatarSection}
            {spotifyEmbedUrl && (
              <motion.div
                initial={previewMode ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 }}
              >
                <iframe
                  src={spotifyEmbedUrl}
                  width="100%"
                  height="152"
                  frameBorder="0"
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  title="Spotify Player"
                  className={styles.spotify}
                />
              </motion.div>
            )}
            {sectionOrder.map((id, i) => renderSection(id, 0.15 + i * 0.07))}
            {!previewMode && user?.email_capture_enabled && user?.username ? (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.38 }}
              >
                <EmailCapture username={user.username} />
              </motion.div>
            ) : null}
            {!previewMode && user.profile_views > 0 && (
              <p className={styles.viewCount}>👁 {user.profile_views} people visited this page</p>
            )}
          </>
        )}
      </motion.div>

      {showBranding && !previewMode ? (
        <>
          <div className={styles.waslaBadge}>
            Made with <strong>Wasla</strong>
          </div>
          <footer className={styles.footer}>
            Made with <span className={styles.footerBrand}>✦ Wasla</span>
          </footer>
        </>
      ) : null}
    </div>
  );
}
