import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../api/client.js';
import styles from './ContactForm.module.css';

export default function ContactForm({ username }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await api.post(`/messages/contact/${username}`, {
        sender_name: name,
        sender_email: email,
        body: message,
      });
      setSuccess(true);
      setName('');
      setEmail('');
      setMessage('');
    } catch (err) {
      setError(err.message || 'Failed to send message. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <AnimatePresence>
        {success && (
          <motion.div
            className={styles.success}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
            role="status"
          >
            <span aria-hidden="true">✓</span>
            Message sent! The page owner will see it in their Wasla inbox.
          </motion.div>
        )}
        {error && (
          <motion.div
            className={styles.error}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            role="alert"
          >
            <span aria-hidden="true">⚠</span>
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      <div className={styles.field}>
        <label htmlFor="contact-name" className={styles.label}>Name</label>
        <input
          id="contact-name"
          type="text"
          className={styles.input}
          placeholder="Your name"
          value={name}
          onChange={e => setName(e.target.value)}
          required
          autoComplete="name"
        />
      </div>

      <div className={styles.field}>
        <label htmlFor="contact-email" className={styles.label}>Email</label>
        <input
          id="contact-email"
          type="email"
          className={styles.input}
          placeholder="you@example.com"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
          autoComplete="email"
        />
      </div>

      <div className={styles.field}>
        <label htmlFor="contact-message" className={styles.label}>Message</label>
        <textarea
          id="contact-message"
          className={styles.textarea}
          placeholder="What's on your mind?"
          value={message}
          onChange={e => setMessage(e.target.value)}
          required
          rows={4}
        />
      </div>

      <button
        type="submit"
        className={styles.submitBtn}
        disabled={loading}
        aria-label="Send message"
      >
        {loading ? 'Sending…' : 'Send message →'}
      </button>
    </form>
  );
}
