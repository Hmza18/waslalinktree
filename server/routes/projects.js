const express = require('express');
const { getDb } = require('../db');
const requireAuth = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

function parseTags(project) {
  return { ...project, tags: JSON.parse(project.tags || '[]') };
}

router.get('/', async (req, res) => {
  try {
    const db = getDb();
    const rows = await db.all('SELECT * FROM projects WHERE user_id = ?', [req.user.id]);
    return res.json({ success: true, data: { projects: rows.map(parseTags) } });
  } catch (err) {
    console.error('GET /projects error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
});

router.post('/', async (req, res) => {
  try {
    const db = getDb();
    const { title, description, url, tags } = req.body;
    if (!title) return res.status(400).json({ success: false, message: 'title is required.' });

    const tagsJson = JSON.stringify(Array.isArray(tags) ? tags : []);
    const result = await db.run(
      'INSERT INTO projects (user_id, title, description, url, tags) VALUES (?, ?, ?, ?, ?)',
      [req.user.id, title, description || '', url || '', tagsJson]
    );

    const project = await db.get('SELECT * FROM projects WHERE id = ?', [result.lastID]);
    return res.status(201).json({ success: true, data: { project: parseTags(project) } });
  } catch (err) {
    console.error('POST /projects error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const db = getDb();
    const project = await db.get('SELECT * FROM projects WHERE id = ?', [req.params.id]);
    if (!project) return res.status(404).json({ success: false, message: 'Project not found.' });
    if (project.user_id !== req.user.id) return res.status(403).json({ success: false, message: 'Forbidden.' });

    const { title, description, url, tags } = req.body;
    const newTags = tags !== undefined ? JSON.stringify(Array.isArray(tags) ? tags : []) : project.tags;
    await db.run(
      'UPDATE projects SET title = ?, description = ?, url = ?, tags = ? WHERE id = ?',
      [title ?? project.title, description ?? project.description, url ?? project.url, newTags, project.id]
    );

    const updated = await db.get('SELECT * FROM projects WHERE id = ?', [project.id]);
    return res.json({ success: true, data: { project: parseTags(updated) } });
  } catch (err) {
    console.error('PUT /projects/:id error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const db = getDb();
    const project = await db.get('SELECT * FROM projects WHERE id = ?', [req.params.id]);
    if (!project) return res.status(404).json({ success: false, message: 'Project not found.' });
    if (project.user_id !== req.user.id) return res.status(403).json({ success: false, message: 'Forbidden.' });

    await db.run('DELETE FROM projects WHERE id = ?', [project.id]);
    return res.json({ success: true, data: { message: 'Project deleted.' } });
  } catch (err) {
    console.error('DELETE /projects/:id error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
});

module.exports = router;
