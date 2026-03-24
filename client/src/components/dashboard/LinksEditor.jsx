import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DndContext, PointerSensor, TouchSensor, closestCenter, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, useSortable, arrayMove } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { api } from '../../api/client.js';
import styles from './LinksEditor.module.css';

function isoToDatetimeLocal(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function datetimeLocalToIso(val) {
  if (!val) return '';
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? '' : d.toISOString();
}

function AdvancedFields({
  slug,
  setSlug,
  isDraft,
  setIsDraft,
  visibleFrom,
  setVisibleFrom,
  visibleUntil,
  setVisibleUntil,
  utmSource,
  setUtmSource,
  utmMedium,
  setUtmMedium,
  utmCampaign,
  setUtmCampaign,
  isFeatured,
  setIsFeatured,
}) {
  return (
    <details className={styles.advanced}>
      <summary className={styles.advancedSummary}>Smart link &amp; UTM (Pro)</summary>
      <div className={styles.advancedBody}>
        <label className={styles.advLabel}>
          URL slug (short link)
          <input
            type="text"
            className={styles.input}
            placeholder="shop"
            value={slug}
            onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
          />
        </label>
        <p className={styles.advHint}>
          Public URL stays the same when you change the destination. Leave empty to use the long URL directly.
        </p>
        <label className={styles.check}>
          <input type="checkbox" checked={isDraft} onChange={(e) => setIsDraft(e.target.checked)} />
          Draft (hidden on public page)
        </label>
        <label className={styles.check}>
          <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} />
          Pin as featured
        </label>
        <div className={styles.advRow}>
          <label className={styles.advLabel}>
            Visible from
            <input
              type="datetime-local"
              className={styles.input}
              value={visibleFrom}
              onChange={(e) => setVisibleFrom(e.target.value)}
            />
          </label>
          <label className={styles.advLabel}>
            Visible until
            <input
              type="datetime-local"
              className={styles.input}
              value={visibleUntil}
              onChange={(e) => setVisibleUntil(e.target.value)}
            />
          </label>
        </div>
        <label className={styles.advLabel}>
          utm_source
          <input type="text" className={styles.input} value={utmSource} onChange={(e) => setUtmSource(e.target.value)} />
        </label>
        <label className={styles.advLabel}>
          utm_medium
          <input type="text" className={styles.input} value={utmMedium} onChange={(e) => setUtmMedium(e.target.value)} />
        </label>
        <label className={styles.advLabel}>
          utm_campaign
          <input type="text" className={styles.input} value={utmCampaign} onChange={(e) => setUtmCampaign(e.target.value)} />
        </label>
      </div>
    </details>
  );
}

function AddLinkForm({ onSave, onCancel }) {
  const [emoji, setEmoji] = useState('🔗');
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [sectionLabel, setSectionLabel] = useState('');
  const [slug, setSlug] = useState('');
  const [isDraft, setIsDraft] = useState(false);
  const [visibleFrom, setVisibleFrom] = useState('');
  const [visibleUntil, setVisibleUntil] = useState('');
  const [utmSource, setUtmSource] = useState('');
  const [utmMedium, setUtmMedium] = useState('');
  const [utmCampaign, setUtmCampaign] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const created = await api.post('/links', {
        emoji,
        title,
        url,
        section_label: sectionLabel,
        slug: slug || undefined,
        is_draft: isDraft,
        visible_from: visibleFrom ? datetimeLocalToIso(visibleFrom) : '',
        visible_until: visibleUntil ? datetimeLocalToIso(visibleUntil) : '',
        utm_source: utmSource || undefined,
        utm_medium: utmMedium || undefined,
        utm_campaign: utmCampaign || undefined,
        is_featured: isFeatured,
      });
      onSave(created.link || created);
    } catch (err) {
      setError(err.message || 'Failed to add link');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      className={styles.addFormCard}
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.25 }}
    >
      <form onSubmit={handleSubmit} noValidate>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {error && (
            <div className={styles.error} role="alert">
              ⚠ {error}
            </div>
          )}
          <div className={styles.formRow}>
            <input
              type="text"
              className={`${styles.input} ${styles.inputEmoji}`}
              placeholder="🔗"
              value={emoji}
              onChange={(e) => setEmoji(e.target.value)}
              maxLength={2}
              aria-label="Link emoji"
            />
            <input
              type="text"
              className={styles.input}
              placeholder="Title (e.g. My Website)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              aria-label="Link title"
              autoFocus
            />
          </div>
          <input
            type="url"
            className={styles.input}
            placeholder="https://example.com"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            required
            aria-label="Link URL"
          />
          <input
            type="text"
            className={styles.input}
            placeholder="Section label (optional, e.g. 'Work')"
            value={sectionLabel}
            onChange={(e) => setSectionLabel(e.target.value)}
            aria-label="Section label"
            maxLength={40}
          />
          <AdvancedFields
            slug={slug}
            setSlug={setSlug}
            isDraft={isDraft}
            setIsDraft={setIsDraft}
            visibleFrom={visibleFrom}
            setVisibleFrom={setVisibleFrom}
            visibleUntil={visibleUntil}
            setVisibleUntil={setVisibleUntil}
            utmSource={utmSource}
            setUtmSource={setUtmSource}
            utmMedium={utmMedium}
            setUtmMedium={setUtmMedium}
            utmCampaign={utmCampaign}
            setUtmCampaign={setUtmCampaign}
            isFeatured={isFeatured}
            setIsFeatured={setIsFeatured}
          />
          <div className={styles.formActions}>
            <button type="button" className={styles.cancelBtn} onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className={styles.saveBtn} disabled={loading}>
              {loading ? 'Adding…' : 'Add link'}
            </button>
          </div>
        </div>
      </form>
    </motion.div>
  );
}

function EditLinkForm({ link, onSave, onCancel }) {
  const [emoji, setEmoji] = useState(link.emoji || '🔗');
  const [title, setTitle] = useState(link.title || '');
  const [url, setUrl] = useState(link.url || '');
  const [sectionLabel, setSectionLabel] = useState(link.section_label || '');
  const [slug, setSlug] = useState(link.slug || '');
  const [isDraft, setIsDraft] = useState(Number(link.is_draft) === 1);
  const [visibleFrom, setVisibleFrom] = useState(isoToDatetimeLocal(link.visible_from));
  const [visibleUntil, setVisibleUntil] = useState(isoToDatetimeLocal(link.visible_until));
  const [utmSource, setUtmSource] = useState(link.utm_source || '');
  const [utmMedium, setUtmMedium] = useState(link.utm_medium || '');
  const [utmCampaign, setUtmCampaign] = useState(link.utm_campaign || '');
  const [isFeatured, setIsFeatured] = useState(Number(link.is_featured) === 1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const updated = await api.put(`/links/${link.id}`, {
        emoji,
        title,
        url,
        section_label: sectionLabel,
        slug,
        is_draft: isDraft,
        visible_from: visibleFrom ? datetimeLocalToIso(visibleFrom) : '',
        visible_until: visibleUntil ? datetimeLocalToIso(visibleUntil) : '',
        utm_source: utmSource || undefined,
        utm_medium: utmMedium || undefined,
        utm_campaign: utmCampaign || undefined,
        is_featured: isFeatured,
      });
      onSave(updated.link || updated);
    } catch (err) {
      setError(err.message || 'Failed to update link');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.formPanel}>
      <form onSubmit={handleSubmit} noValidate>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {error && (
            <div className={styles.error} role="alert">
              ⚠ {error}
            </div>
          )}
          <div className={styles.formRow}>
            <input
              type="text"
              className={`${styles.input} ${styles.inputEmoji}`}
              placeholder="🔗"
              value={emoji}
              onChange={(e) => setEmoji(e.target.value)}
              maxLength={2}
              aria-label="Link emoji"
            />
            <input
              type="text"
              className={styles.input}
              placeholder="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              aria-label="Link title"
              autoFocus
            />
          </div>
          <input
            type="url"
            className={styles.input}
            placeholder="https://example.com"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            required
            aria-label="Link URL"
          />
          <input
            type="text"
            className={styles.input}
            placeholder="Section label (optional, e.g. 'Work')"
            value={sectionLabel}
            onChange={(e) => setSectionLabel(e.target.value)}
            aria-label="Section label"
            maxLength={40}
          />
          <AdvancedFields
            slug={slug}
            setSlug={setSlug}
            isDraft={isDraft}
            setIsDraft={setIsDraft}
            visibleFrom={visibleFrom}
            setVisibleFrom={setVisibleFrom}
            visibleUntil={visibleUntil}
            setVisibleUntil={setVisibleUntil}
            utmSource={utmSource}
            setUtmSource={setUtmSource}
            utmMedium={utmMedium}
            setUtmMedium={setUtmMedium}
            utmCampaign={utmCampaign}
            setUtmCampaign={setUtmCampaign}
            isFeatured={isFeatured}
            setIsFeatured={setIsFeatured}
          />
          <div className={styles.formActions}>
            <button type="button" className={styles.cancelBtn} onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className={styles.saveBtn} disabled={loading}>
              {loading ? 'Saving…' : 'Save'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

function SortableLinkItem({ link, editingId, deletingId, onEdit, onDelete, children, username }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: String(link.id) });

  const dragStyle = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <motion.li
      ref={setNodeRef}
      layout
      className={`${styles.item} ${isDragging ? styles.itemDragging : ''}`}
      style={dragStyle}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0, scale: isDragging ? 1.03 : 1 }}
      exit={{ opacity: 0, x: -20, height: 0 }}
      transition={{ duration: 0.25 }}
    >
      <div className={styles.itemRow}>
        <button
          type="button"
          ref={setActivatorNodeRef}
          className={styles.dragHandle}
          aria-label={`Drag to reorder ${link.title}`}
          {...attributes}
          {...listeners}
        >
          ⠿
        </button>
        <span className={styles.itemEmoji}>{link.emoji || '🔗'}</span>
        <div className={styles.itemInfo}>
          <div className={styles.itemTitle}>{link.title}</div>
          <div className={styles.itemUrl}>{link.url}</div>
          {link.slug && username ? (
            <div className={styles.smartHint}>
              Smart link: /api/go/{username}/{link.slug}
            </div>
          ) : null}
        </div>
        {link.click_count > 0 && (
          <span className={styles.clickBadge}>{link.click_count} clicks</span>
        )}
        <div className={styles.itemActions}>
          <button
            type="button"
            className={styles.iconBtn}
            onClick={() => onEdit(editingId === link.id ? null : link.id)}
            aria-label="Edit link"
            title="Edit"
          >
            ✏
          </button>
          <button
            type="button"
            className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
            onClick={() => onDelete(link.id)}
            disabled={deletingId === link.id}
            aria-label="Delete link"
            title="Delete"
          >
            {deletingId === link.id ? '…' : '✕'}
          </button>
        </div>
      </div>
      {children}
    </motion.li>
  );
}

export default function LinksEditor({ links, onLinksChange, username }) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [reorderError, setReorderError] = useState('');
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 120, tolerance: 5 } })
  );

  const handleAdd = (createdLink) => {
    setShowAddForm(false);
    if (!createdLink) return;
    onLinksChange((prev) => [...prev, createdLink]);
  };

  const handleEdit = (updatedLink) => {
    setEditingId(null);
    if (!updatedLink) return;
    onLinksChange((prev) => prev.map((l) => (l.id === updatedLink.id ? { ...l, ...updatedLink } : l)));
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this link?')) return;
    setDeletingId(id);
    try {
      await api.delete(`/links/${id}`);
      onLinksChange((prev) => prev.filter((link) => link.id !== id));
    } catch (err) {
      console.error(err);
    } finally {
      setDeletingId(null);
    }
  };

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    if (!active?.id || !over?.id || active.id === over.id) return;
    setReorderError('');
    const oldIndex = links.findIndex((item) => String(item.id) === String(active.id));
    const newIndex = links.findIndex((item) => String(item.id) === String(over.id));
    if (oldIndex < 0 || newIndex < 0) return;

    const previous = [...links];
    const next = arrayMove(links, oldIndex, newIndex);
    onLinksChange(next);

    try {
      await api.put('/links/reorder', { linkIds: next.map((item) => item.id) });
    } catch (err) {
      onLinksChange(previous);
      setReorderError(err.message || 'Could not save new order');
    }
  };

  return (
    <div className={styles.editor}>
      <div className={styles.header}>
        <h2 className={styles.sectionTitle}>Links</h2>
        <button
          type="button"
          className={styles.addBtn}
          onClick={() => {
            setShowAddForm((v) => !v);
            setEditingId(null);
          }}
          aria-label="Add new link"
        >
          {showAddForm ? '✕ Cancel' : '+ Add link'}
        </button>
      </div>

      <AnimatePresence>
        {showAddForm && (
          <AddLinkForm onSave={handleAdd} onCancel={() => setShowAddForm(false)} />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {reorderError ? (
          <motion.div
            className={styles.errorToast}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
          >
            ⚠ {reorderError}
          </motion.div>
        ) : null}
      </AnimatePresence>

      {links.length === 0 && !showAddForm ? (
        <div className={styles.empty}>
          <span className={styles.emptyIcon}>🔗</span>
          <p>No links yet. Add your first link!</p>
        </div>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={links.map((link) => String(link.id))} strategy={verticalListSortingStrategy}>
            <ul className={styles.list}>
              <AnimatePresence initial={false}>
                {links.map((link) => (
                  <SortableLinkItem
                    key={link.id}
                    link={link}
                    editingId={editingId}
                    deletingId={deletingId}
                    onEdit={setEditingId}
                    onDelete={handleDelete}
                    username={username}
                  >
                    <AnimatePresence>
                      {editingId === link.id && (
                        <EditLinkForm link={link} onSave={handleEdit} onCancel={() => setEditingId(null)} />
                      )}
                    </AnimatePresence>
                  </SortableLinkItem>
                ))}
              </AnimatePresence>
            </ul>
          </SortableContext>
        </DndContext>
      )}
    </div>
  );
}
