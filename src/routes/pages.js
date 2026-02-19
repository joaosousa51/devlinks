const express = require('express');
const path = require('path');
const db = require('../models/database');
const { optionalAuth } = require('../middleware/auth');

const router = express.Router();

const viewsDir = path.join(__dirname, '..', 'views');

// Login page
router.get('/login', optionalAuth, (req, res) => {
  if (req.user) return res.redirect('/admin');
  res.sendFile(path.join(viewsDir, 'login.html'));
});

// Register page
router.get('/register', optionalAuth, (req, res) => {
  if (req.user) return res.redirect('/admin');
  res.sendFile(path.join(viewsDir, 'register.html'));
});

// Admin panel
router.get('/admin', (req, res) => {
  res.sendFile(path.join(viewsDir, 'admin', 'dashboard.html'));
});

// Public profile page
router.get('/:username', (req, res) => {
  const { username } = req.params;

  // Avoid matching static files and api routes
  if (['api', 'admin', 'login', 'register', 'css', 'js', 'favicon.ico'].includes(username)) {
    return res.status(404).send('Not found');
  }

  const user = db.prepare('SELECT id FROM users WHERE username = ?').get(username.toLowerCase());
  if (!user) {
    return res.status(404).sendFile(path.join(viewsDir, '404.html'));
  }

  res.sendFile(path.join(viewsDir, 'public', 'profile.html'));
});

module.exports = router;
