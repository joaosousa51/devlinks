const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../models/database');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// GET /api/links - Get all links for authenticated user
router.get('/', authMiddleware, (req, res) => {
  const links = db.prepare('SELECT * FROM links WHERE user_id = ? ORDER BY position ASC').all(req.user.id);
  res.json({ links });
});

// POST /api/links - Create a new link
router.post('/', authMiddleware, (req, res) => {
  const { title, url, icon } = req.body;

  if (!title || !url) {
    return res.status(400).json({ error: 'Título e URL são obrigatórios' });
  }

  // Get the next position
  const maxPos = db.prepare('SELECT MAX(position) as max FROM links WHERE user_id = ?').get(req.user.id);
  const position = (maxPos?.max ?? -1) + 1;

  const id = uuidv4();
  db.prepare(`
    INSERT INTO links (id, user_id, title, url, icon, position)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(id, req.user.id, title, url, icon || 'link', position);

  const link = db.prepare('SELECT * FROM links WHERE id = ?').get(id);
  res.status(201).json({ link });
});

// PUT /api/links/:id - Update a link
router.put('/:id', authMiddleware, (req, res) => {
  const { id } = req.params;
  const { title, url, icon, is_active } = req.body;

  const link = db.prepare('SELECT * FROM links WHERE id = ? AND user_id = ?').get(id, req.user.id);
  if (!link) {
    return res.status(404).json({ error: 'Link não encontrado' });
  }

  db.prepare(`
    UPDATE links SET
      title = COALESCE(?, title),
      url = COALESCE(?, url),
      icon = COALESCE(?, icon),
      is_active = COALESCE(?, is_active),
      updated_at = CURRENT_TIMESTAMP
    WHERE id = ? AND user_id = ?
  `).run(title, url, icon, is_active, id, req.user.id);

  const updated = db.prepare('SELECT * FROM links WHERE id = ?').get(id);
  res.json({ link: updated });
});

// DELETE /api/links/:id - Delete a link
router.delete('/:id', authMiddleware, (req, res) => {
  const { id } = req.params;

  const link = db.prepare('SELECT * FROM links WHERE id = ? AND user_id = ?').get(id, req.user.id);
  if (!link) {
    return res.status(404).json({ error: 'Link não encontrado' });
  }

  db.prepare('DELETE FROM links WHERE id = ? AND user_id = ?').run(id, req.user.id);
  res.json({ message: 'Link removido com sucesso' });
});

// PUT /api/links/reorder - Reorder links
router.put('/reorder/batch', authMiddleware, (req, res) => {
  const { order } = req.body; // Array of { id, position }

  if (!Array.isArray(order)) {
    return res.status(400).json({ error: 'Array de ordem é obrigatório' });
  }

  const stmt = db.prepare('UPDATE links SET position = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?');
  const updateMany = db.transaction((items) => {
    for (const item of items) {
      stmt.run(item.position, item.id, req.user.id);
    }
  });

  updateMany(order);
  const links = db.prepare('SELECT * FROM links WHERE user_id = ? ORDER BY position ASC').all(req.user.id);
  res.json({ links });
});

// POST /api/links/:id/click - Register a click
router.post('/:id/click', (req, res) => {
  const { id } = req.params;

  const link = db.prepare('SELECT * FROM links WHERE id = ?').get(id);
  if (!link) {
    return res.status(404).json({ error: 'Link não encontrado' });
  }

  // Increment click counter
  db.prepare('UPDATE links SET clicks = clicks + 1 WHERE id = ?').run(id);

  // Log the click
  db.prepare(`
    INSERT INTO click_logs (link_id, ip_address, user_agent, referer)
    VALUES (?, ?, ?, ?)
  `).run(id, req.ip, req.headers['user-agent'] || '', req.headers['referer'] || '');

  res.json({ message: 'Click registrado', url: link.url });
});

// GET /api/links/stats - Get click stats
router.get('/stats/overview', authMiddleware, (req, res) => {
  const links = db.prepare('SELECT id, title, url, clicks FROM links WHERE user_id = ? ORDER BY clicks DESC').all(req.user.id);

  const totalClicks = links.reduce((sum, l) => sum + l.clicks, 0);

  // Clicks in the last 7 days
  const recentClicks = db.prepare(`
    SELECT COUNT(*) as count FROM click_logs cl
    JOIN links l ON cl.link_id = l.id
    WHERE l.user_id = ? AND cl.clicked_at >= datetime('now', '-7 days')
  `).get(req.user.id);

  // Clicks per day (last 30 days)
  const clicksPerDay = db.prepare(`
    SELECT DATE(cl.clicked_at) as date, COUNT(*) as count
    FROM click_logs cl
    JOIN links l ON cl.link_id = l.id
    WHERE l.user_id = ? AND cl.clicked_at >= datetime('now', '-30 days')
    GROUP BY DATE(cl.clicked_at)
    ORDER BY date ASC
  `).all(req.user.id);

  res.json({
    total_clicks: totalClicks,
    recent_clicks_7d: recentClicks?.count || 0,
    total_links: links.length,
    links_by_clicks: links,
    clicks_per_day: clicksPerDay
  });
});

module.exports = router;
