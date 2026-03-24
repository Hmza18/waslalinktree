import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../../api/client.js';
import styles from './MessagesPanel.module.css';

function formatDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function MessagesPanel({ onInboxUpdated }) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const fetchMessages = async () => {
    try {
      setError('');
      const data = await api.get('/messages');
      const list = data?.messages ?? [];
      setMessages(Array.isArray(list) ? list : []);
      const hadUnread = (data?.unreadCount ?? 0) > 0;
      if (hadUnread) {
        try {
          await api.post('/messages/mark-read', {});
          setMessages((prev) =>
            prev.map((m) => ({ ...m, read_at: m.read_at || new Date().toISOString() }))
          );
        } catch {
          /* non-fatal */
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to load messages');
    } finally {
      setLoading(false);
      onInboxUpdated?.();
    }
  };

  useEffect(() => {
    fetchMessages();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mount-only load
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this message?')) return;
    setDeletingId(id);
    try {
      await api.delete(`/messages/${id}`);
      setMessages((prev) => prev.filter((m) => m.id !== id));
      onInboxUpdated?.();
    } catch (err) {
      console.error(err);
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return <div className={styles.loading}>Loading messages…</div>;
  }

  return (
    <div className={styles.panel}>
      <h2 className={styles.sectionTitle}>Messages</h2>
      <p className={styles.sectionSub}>
        Contact form submissions from your public page are saved here — your Wasla inbox. You can also forward copies via webhook in Profile settings.
      </p>

      {error && (
        <div className={styles.error} role="alert">⚠ {error}</div>
      )}

      {messages.length === 0 && !error ? (
        <div className={styles.empty}>
          <span className={styles.emptyIcon}>💬</span>
          <p className={styles.emptyTitle}>No messages yet</p>
          <p className={styles.emptyText}>
            When visitors use “Get in touch” on your page, those messages show up here.
          </p>
        </div>
      ) : (
        <ul className={styles.list}>
          <AnimatePresence initial={false}>
            {messages.map((msg, i) => (
              <motion.li
                key={msg.id}
                layout
                className={`${styles.item} ${!msg.read_at ? styles.itemUnread : ''}`}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -24, height: 0, marginBottom: 0 }}
                transition={{ duration: 0.25, delay: i * 0.05 }}
              >
                <div className={styles.itemHeader}>
                  <div className={styles.senderInfo}>
                    <span className={styles.senderName}>{msg.sender_name || 'Anonymous'}</span>
                    {msg.sender_email && (
                      <span className={styles.senderEmail}>{msg.sender_email}</span>
                    )}
                  </div>
                  <span className={styles.timestamp}>{formatDate(msg.created_at)}</span>
                </div>
                <p className={styles.messageBody}>{msg.body}</p>
                <div className={styles.itemActions}>
                  <button
                    type="button"
                    className={styles.deleteBtn}
                    onClick={() => handleDelete(msg.id)}
                    disabled={deletingId === msg.id}
                    aria-label="Delete message"
                  >
                    {deletingId === msg.id ? 'Deleting…' : 'Delete'}
                  </button>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}
