import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAppTheme } from '../hooks/useAppTheme.js';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext.jsx';
import { useDashboard } from '../hooks/useDashboard.js';
import ProfileEditor from '../components/dashboard/ProfileEditor.jsx';
import LinksEditor from '../components/dashboard/LinksEditor.jsx';
import ProjectsEditor from '../components/dashboard/ProjectsEditor.jsx';
import MessagesPanel from '../components/dashboard/MessagesPanel.jsx';
import LivePreview from '../components/dashboard/LivePreview.jsx';
import UpgradeBanner from '../components/dashboard/UpgradeBanner.jsx';
import ThemePicker from '../components/dashboard/ThemePicker.jsx';
import AnalyticsPanel from '../components/dashboard/AnalyticsPanel.jsx';
import SubscribersPanel from '../components/dashboard/SubscribersPanel.jsx';
import QRSection from '../components/dashboard/QRSection.jsx';
import LayoutEditor from '../components/dashboard/LayoutEditor.jsx';
import WaslaLogo from '../components/WaslaLogo.jsx';
import styles from './Dashboard.module.css';

const TABS = ['Profile', 'Links', 'Projects', 'Messages', 'Design', 'Layout', 'Analytics', 'Subscribers', 'QR Code'];
const MOBILE_PANELS = ['Edit', 'Preview'];

export default function Dashboard() {
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { theme: appShellTheme, toggle: toggleTheme } = useAppTheme();
  const {
    profileDraft,
    isDirty,
    isSaving,
    saveError,
    savedAt,
    loadProfile,
    updateUserField,
    setLinks,
    discardChanges,
    saveChanges,
  } = useDashboard();

  const [activeTab, setActiveTab] = useState('Profile');
  const [mobilePanel, setMobilePanel] = useState('Edit');
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');
  const [paymentNotice, setPaymentNotice] = useState('');
  const [paymentNoticeType, setPaymentNoticeType] = useState('success');
  const [unreadMessageCount, setUnreadMessageCount] = useState(0);

  const refreshUnreadMessages = useCallback(async () => {
    try {
      const d = await api.get('/messages/unread-count');
      setUnreadMessageCount(d?.count ?? 0);
    } catch {
      setUnreadMessageCount(0);
    }
  }, []);

  useEffect(() => {
    const returningFromStripe =
      searchParams.get('checkout') === 'success' && searchParams.get('session_id');
    if (returningFromStripe) return;

    const run = async () => {
      try {
        setFetchError('');
        await loadProfile();
      } catch (err) {
        setFetchError(err.message || 'Failed to load profile');
      } finally {
        setLoading(false);
      }
    };
    run();
  }, [loadProfile, searchParams]);

  useEffect(() => {
    if (loading) return;
    refreshUnreadMessages();
  }, [loading, refreshUnreadMessages]);

  /** After Stripe Checkout success_url, confirm session and unlock profile (test or live). */
  useEffect(() => {
    const checkout = searchParams.get('checkout');
    const sessionId = searchParams.get('session_id');
    if (checkout !== 'success' || !sessionId) return undefined;

    let cancelled = false;
    (async () => {
      try {
        const { user: updated } = await api.get(
          `/pay/complete-session?session_id=${encodeURIComponent(sessionId)}`
        );
        if (!cancelled && updated) {
          updateUser(updated);
          await loadProfile();
          setPaymentNotice('Payment successful. Your Wasla page is now unlocked.');
          setPaymentNoticeType('success');
        }
      } catch (err) {
        if (!cancelled) setFetchError(err.message || 'Could not confirm payment.');
      } finally {
        if (!cancelled) navigate('/dashboard', { replace: true });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [searchParams, navigate, updateUser, loadProfile]);

  /** Stripe Checkout cancel_url -> show a clear, non-blocking notice. */
  useEffect(() => {
    if (searchParams.get('checkout') !== 'cancelled') return;
    setPaymentNotice('Payment canceled. You can try again any time.');
    setPaymentNoticeType('info');
    navigate('/dashboard', { replace: true });
  }, [searchParams, navigate]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleUpgrade = (updatedUser) => {
    updateUser(updatedUser);
  };

  const handleSaveChanges = async () => {
    const result = await saveChanges();
    if (result?.ok && result.user?.username && result.user.username !== user?.username) {
      updateUser({ ...user, username: result.user.username });
    }
  };

  const renderTabContent = () => {
    if (!profileDraft) return null;

    switch (activeTab) {
      case 'Profile':
        return (
          <ProfileEditor
            user={profileDraft.user}
            onFieldChange={updateUserField}
          />
        );
      case 'Links':
        return (
          <LinksEditor
            links={profileDraft.links || []}
            onLinksChange={setLinks}
            username={user?.username}
          />
        );
      case 'Projects':
        return (
          <ProjectsEditor
            projects={profileDraft.projects || []}
            onSave={loadProfile}
          />
        );
      case 'Messages':
        return <MessagesPanel onInboxUpdated={refreshUnreadMessages} />;
      case 'Design':
        return (
          <ThemePicker
            user={profileDraft.user}
            onFieldChange={updateUserField}
          />
        );
      case 'Layout':
        return (
          <LayoutEditor
            user={profileDraft.user}
            onFieldChange={updateUserField}
          />
        );
      case 'Analytics':
        return <AnalyticsPanel />;
      case 'Subscribers':
        return <SubscribersPanel />;
      case 'QR Code':
        return <QRSection username={user?.username} />;
      default:
        return null;
    }
  };

  const dashPref = profileDraft?.user?.dashboard_theme || 'system';
  const resolvedDash = dashPref === 'system' ? appShellTheme : dashPref;

  return (
    <div className={styles.dashboard} data-dash={resolvedDash}>
      <div className={styles.topBar}>
        <div className={styles.topBarLeft}>
          <Link to="/" className={styles.logoLink}><WaslaLogo /></Link>
          {user && (
            <>
              <span className={styles.userHandle}>👋 @{user.username}</span>
              <Link
                to={`/u/${user.username}`}
                className={styles.viewProfileLink}
                target="_blank"
                rel="noopener noreferrer"
              >
                View profile →
              </Link>
            </>
          )}
        </div>
        <div className={styles.topBarRight}>
          <button
            type="button"
            className={styles.themeToggle}
            onClick={toggleTheme}
            aria-label={`Switch to ${appShellTheme === 'light' ? 'dark' : 'light'} mode`}
          >
            {appShellTheme === 'light' ? '🌙' : '☀️'}
          </button>
          <button
            type="button"
            className={styles.logoutBtn}
            onClick={handleLogout}
            aria-label="Log out"
          >
            Logout
          </button>
        </div>
      </div>

      {loading ? (
        <div className={styles.loadingState}>Loading your profile…</div>
      ) : fetchError ? (
        <div className={styles.errorState}>
          <span>⚠ {fetchError}</span>
          <button type="button" onClick={loadProfile} style={{ color: 'var(--accent)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}>
            Retry
          </button>
        </div>
      ) : (
        <>
          {paymentNotice ? (
            <div
              className={`${styles.paymentNotice} ${
                paymentNoticeType === 'success' ? styles.paymentNoticeSuccess : styles.paymentNoticeInfo
              }`}
              role="status"
            >
              {paymentNotice}
            </div>
          ) : null}
          <div className={styles.mobileTabs}>
            {MOBILE_PANELS.map(panel => (
              <button
                key={panel}
                type="button"
                className={`${styles.mobileTab} ${mobilePanel === panel ? styles.mobileTabActive : ''}`}
                onClick={() => setMobilePanel(panel)}
              >
                {panel}
              </button>
            ))}
          </div>

          <div className={styles.body}>
            <div
              className={`${styles.leftPanel} ${mobilePanel === 'Preview' ? styles.mobileHidden : ''}`}
            >
              <AnimatePresence>
                {user && !user.is_paid && (
                  <UpgradeBanner onUpgrade={handleUpgrade} />
                )}
              </AnimatePresence>

              <div className={styles.tabs}>
                {TABS.map(tab => (
                  <button
                    key={tab}
                    type="button"
                    className={`${styles.tab} ${activeTab === tab ? styles.tabActive : ''}`}
                    onClick={() => setActiveTab(tab)}
                  >
                    <span className={styles.tabInner}>
                      {tab}
                      {tab === 'Messages' && unreadMessageCount > 0 ? (
                        <span className={styles.tabBadge} aria-label={`${unreadMessageCount} unread messages`}>
                          {unreadMessageCount > 9 ? '9+' : unreadMessageCount}
                        </span>
                      ) : null}
                    </span>
                  </button>
                ))}
              </div>

              <div className={styles.tabContent}>
                <div className={styles.saveBar}>
                  <div className={styles.saveLeft}>
                    <AnimatePresence>
                      {isDirty && (
                        <motion.span
                          className={styles.unsaved}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                        >
                          Unsaved changes
                        </motion.span>
                      )}
                    </AnimatePresence>
                    <AnimatePresence>
                      {savedAt ? (
                        <motion.span
                          className={styles.saved}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                        >
                          Saved!
                        </motion.span>
                      ) : null}
                    </AnimatePresence>
                    {saveError ? <span className={styles.saveError}>⚠ {saveError}</span> : null}
                  </div>
                  <div className={styles.saveRight}>
                    {isDirty ? (
                      <button type="button" className={styles.discardBtn} onClick={discardChanges}>
                        Discard changes
                      </button>
                    ) : null}
                    <button
                      type="button"
                      className={styles.saveBtn}
                      disabled={!isDirty || isSaving}
                      onClick={handleSaveChanges}
                    >
                      {isSaving ? <span className={styles.spinner} aria-hidden="true" /> : null}
                      {isSaving ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                </div>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -12 }}
                    transition={{ duration: 0.2 }}
                  >
                    {renderTabContent()}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            <div
              className={`${styles.rightPanel} ${mobilePanel === 'Edit' ? styles.mobileHidden : ''}`}
            >
              <div className={styles.rightPanelInner}>
                <p className={styles.previewLabel}>Live Preview</p>
                <LivePreview profileData={profileDraft} />
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
