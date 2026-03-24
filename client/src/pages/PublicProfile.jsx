import { useCallback, useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { api } from '../api/client.js';
import ProfilePreview from '../components/profile/ProfilePreview.jsx';
import PasswordGate from '../components/profile/PasswordGate.jsx';
import styles from './PublicProfile.module.css';

const FONT_LINKS = {
  dm: 'https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,400;0,600;1,400&family=DM+Serif+Display:ital@0;1&display=swap',
  fraunces:
    'https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,400;0,700&family=Fraunces:ital,opsz,wght@0,400;0,600;1,400&display=swap',
};

export default function PublicProfile() {
  const { username } = useParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [unlockToken, setUnlockToken] = useState(() =>
    typeof sessionStorage !== 'undefined' ? sessionStorage.getItem(`wasla_unlock_${username}`) || '' : ''
  );

  useEffect(() => {
    setUnlockToken(sessionStorage.getItem(`wasla_unlock_${username}`) || '');
  }, [username]);

  const fetchProfile = useCallback(async () => {
    const headers = {};
    const stored = sessionStorage.getItem(`wasla_unlock_${username}`);
    const token = unlockToken || stored || '';
    if (token) headers['X-Page-Unlock'] = token;

    const data = await api.get(`/profile/${username}`, { headers });
    setProfile(data);
    if (!data?.user?.locked) {
      api.post(`/profile/${username}/view`, {}).catch(() => {});
    }
  }, [username, unlockToken]);

  useEffect(() => {
    const run = async () => {
      try {
        setNotFound(false);
        await fetchProfile();
      } catch {
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    };
    run();
  }, [fetchProfile]);

  const handleUnlocked = (token) => {
    sessionStorage.setItem(`wasla_unlock_${username}`, token);
    setUnlockToken(token);
    setLoading(true);
    setNotFound(false);
  };

  if (loading) {
    return (
      <div className={styles.loadingState}>
        Loading profile…
      </div>
    );
  }

  if (notFound || !profile) {
    return (
      <div className={styles.notFound}>
        <span className={styles.notFoundEmoji}>🔍</span>
        <h1 className={styles.notFoundTitle}>Profile not found</h1>
        <p className={styles.notFoundSub}>The page @{username} doesn&apos;t exist (yet).</p>
        <Link to="/" className={styles.notFoundLink}>Go home</Link>
      </div>
    );
  }

  if (profile?.user?.locked) {
    return (
      <div className={styles.pageRoot}>
        <PasswordGate username={username} onUnlocked={handleUnlocked} />
      </div>
    );
  }

  const u = profile.user || {};
  const title = u.og_title || `${u.name || '@' + u.username} — Wasla`;
  const desc = u.og_description || u.bio || '';
  const ogImage = u.og_image_url || u.avatar_url || '';
  const fontPair = u.font_pair || 'default';
  const fontHref = FONT_LINKS[fontPair];

  return (
    <div className={styles.pageRoot}>
      <Helmet>
        <title>{title}</title>
        {desc ? <meta name="description" content={desc} /> : null}
        <meta property="og:title" content={title} />
        {desc ? <meta property="og:description" content={desc} /> : null}
        {ogImage ? <meta property="og:image" content={ogImage} /> : null}
        <meta property="og:type" content="profile" />
        {u.favicon_url ? <link rel="icon" href={u.favicon_url} /> : null}
        {fontHref ? <link rel="stylesheet" href={fontHref} /> : null}
      </Helmet>
      <ProfilePreview profile={profile} />
    </div>
  );
}
