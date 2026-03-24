import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../../api/client.js';
import styles from './ProjectsEditor.module.css';

function ProjectForm({ initial, onSave, onCancel, loading, error, submitLabel }) {
  const [title, setTitle] = useState(initial?.title || '');
  const [description, setDescription] = useState(initial?.description || '');
  const [url, setUrl] = useState(initial?.url || '');
  const [tagsInput, setTagsInput] = useState(
    initial?.tags ? initial.tags.join(', ') : ''
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    const tags = tagsInput
      .split(',')
      .map(t => t.trim())
      .filter(Boolean);
    onSave({ title, description, url, tags });
  };

  return (
    <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      {error && (
        <div className={styles.error} role="alert">⚠ {error}</div>
      )}
      <input
        type="text"
        className={styles.input}
        placeholder="Project title"
        value={title}
        onChange={e => setTitle(e.target.value)}
        required
        aria-label="Project title"
        autoFocus
      />
      <textarea
        className={styles.textarea}
        placeholder="Short description…"
        value={description}
        onChange={e => setDescription(e.target.value)}
        rows={2}
        aria-label="Project description"
      />
      <input
        type="url"
        className={styles.input}
        placeholder="https://github.com/you/project"
        value={url}
        onChange={e => setUrl(e.target.value)}
        aria-label="Project URL"
      />
      <div>
        <input
          type="text"
          className={styles.input}
          placeholder="react, typescript, open-source"
          value={tagsInput}
          onChange={e => setTagsInput(e.target.value)}
          aria-label="Project tags (comma separated)"
        />
        <p className={styles.hintText}>Comma-separated tags</p>
      </div>
      <div className={styles.formActions}>
        <button type="button" className={styles.cancelBtn} onClick={onCancel}>Cancel</button>
        <button type="submit" className={styles.saveBtn} disabled={loading}>
          {loading ? 'Saving…' : submitLabel}
        </button>
      </div>
    </form>
  );
}

export default function ProjectsEditor({ projects, onSave }) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [addLoading, setAddLoading] = useState(false);
  const [addError, setAddError] = useState('');
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const handleAdd = async (fields) => {
    setAddError('');
    setAddLoading(true);
    try {
      await api.post('/projects', fields);
      setShowAddForm(false);
      onSave();
    } catch (err) {
      setAddError(err.message || 'Failed to add project');
    } finally {
      setAddLoading(false);
    }
  };

  const handleEdit = async (id, fields) => {
    setEditError('');
    setEditLoading(true);
    try {
      await api.put(`/projects/${id}`, fields);
      setEditingId(null);
      onSave();
    } catch (err) {
      setEditError(err.message || 'Failed to update project');
    } finally {
      setEditLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this project?')) return;
    setDeletingId(id);
    try {
      await api.delete(`/projects/${id}`);
      onSave();
    } catch (err) {
      console.error(err);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className={styles.editor}>
      <div className={styles.header}>
        <h2 className={styles.sectionTitle}>Projects</h2>
        <button
          type="button"
          className={styles.addBtn}
          onClick={() => { setShowAddForm(v => !v); setEditingId(null); setAddError(''); }}
          aria-label="Add new project"
        >
          {showAddForm ? '✕ Cancel' : '+ Add project'}
        </button>
      </div>

      <AnimatePresence>
        {showAddForm && (
          <motion.div
            className={styles.addFormCard}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
          >
            <ProjectForm
              onSave={handleAdd}
              onCancel={() => setShowAddForm(false)}
              loading={addLoading}
              error={addError}
              submitLabel="Add project"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {projects.length === 0 && !showAddForm ? (
        <div className={styles.empty}>
          <span className={styles.emptyIcon}>🚀</span>
          <p>No projects yet. Showcase your work!</p>
        </div>
      ) : (
        <ul className={styles.list}>
          <AnimatePresence initial={false}>
            {projects.map(project => (
              <motion.li
                key={project.id}
                layout
                className={styles.item}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20, height: 0 }}
                transition={{ duration: 0.25 }}
              >
                <div className={styles.itemRow}>
                  <div className={styles.itemInfo}>
                    <div className={styles.itemTitle}>{project.title}</div>
                    {project.description && (
                      <div className={styles.itemDesc}>{project.description}</div>
                    )}
                    {project.tags?.length > 0 && (
                      <div className={styles.itemTags}>
                        {project.tags.map(tag => (
                          <span key={tag} className={styles.tag}>{tag}</span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className={styles.itemActions}>
                    <button
                      type="button"
                      className={styles.iconBtn}
                      onClick={() => { setEditingId(editingId === project.id ? null : project.id); setEditError(''); }}
                      aria-label="Edit project"
                      title="Edit"
                    >
                      ✏
                    </button>
                    <button
                      type="button"
                      className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
                      onClick={() => handleDelete(project.id)}
                      disabled={deletingId === project.id}
                      aria-label="Delete project"
                      title="Delete"
                    >
                      {deletingId === project.id ? '…' : '✕'}
                    </button>
                  </div>
                </div>
                <AnimatePresence>
                  {editingId === project.id && (
                    <motion.div
                      className={styles.formPanel}
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <ProjectForm
                        initial={project}
                        onSave={(fields) => handleEdit(project.id, fields)}
                        onCancel={() => setEditingId(null)}
                        loading={editLoading}
                        error={editError}
                        submitLabel="Save changes"
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}
