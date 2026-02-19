const express = require('express');
const db = require('../models/database');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// PUT /api/profile - Update profile
router.put('/', authMiddleware, (req, res) => {
  const { display_name, bio, avatar_url, theme } = req.body;

  const validThemes = ['default', 'dark', 'ocean', 'forest', 'sunset', 'neon', 'minimal', 'retro'];
  if (theme && !validThemes.includes(theme)) {
    return res.status(400).json({ error: 'Tema inválido', valid_themes: validThemes });
  }

  db.prepare(`
    UPDATE users SET
      display_name = COALESCE(?, display_name),
      bio = COALESCE(?, bio),
      avatar_url = COALESCE(?, avatar_url),
      theme = COALESCE(?, theme),
      updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(display_name, bio, avatar_url, theme, req.user.id);

  const user = db.prepare('SELECT id, username, email, display_name, bio, avatar_url, theme FROM users WHERE id = ?').get(req.user.id);
  res.json({ user });
});

// GET /api/profile/:username - Get public profile
router.get('/:username', (req, res) => {
  const { username } = req.params;

  const user = db.prepare('SELECT id, username, display_name, bio, avatar_url, theme FROM users WHERE username = ?').get(username.toLowerCase());
  if (!user) {
    return res.status(404).json({ error: 'Perfil não encontrado' });
  }

  const links = db.prepare('SELECT id, title, url, icon, clicks FROM links WHERE user_id = ? AND is_active = 1 ORDER BY position ASC').all(user.id);

  res.json({ user, links });
});

// GET /api/profile/themes/list - Get available themes
router.get('/themes/list', (req, res) => {
  res.json({
    themes: [
      { id: 'default', name: 'Padrão', description: 'Tema claro padrão' },
      { id: 'dark', name: 'Escuro', description: 'Tema escuro elegante' },
      { id: 'ocean', name: 'Oceano', description: 'Tons de azul profundo' },
      { id: 'forest', name: 'Floresta', description: 'Tons de verde natural' },
      { id: 'sunset', name: 'Pôr do Sol', description: 'Gradiente quente' },
      { id: 'neon', name: 'Neon', description: 'Cores vibrantes cyberpunk' },
      { id: 'minimal', name: 'Minimalista', description: 'Clean e simples' },
      { id: 'retro', name: 'Retrô', description: 'Estilo vintage' }
    ]
  });
});

module.exports = router;
