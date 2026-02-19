require('dotenv').config();

const bcrypt = require('bcrypt');
const { v4: uuidv4 } = require('uuid');
const db = require('./models/database');

async function seed() {
  console.log('🌱 Seeding database...');

  // Create demo user
  const userId = uuidv4();
  const hashedPassword = await bcrypt.hash('123456', 12);

  db.prepare(`
    INSERT OR IGNORE INTO users (id, username, email, password, display_name, bio, theme)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    userId,
    'demo',
    'demo@devlinks.com',
    hashedPassword,
    'Dev Demo',
    '🚀 Desenvolvedor Full Stack | Apaixonado por código e café',
    'dark'
  );

  // Create demo links
  const demoLinks = [
    { title: 'GitHub', url: 'https://github.com', icon: '🐙' },
    { title: 'LinkedIn', url: 'https://linkedin.com', icon: '💼' },
    { title: 'Portfolio', url: 'https://example.com', icon: '🌐' },
    { title: 'Blog', url: 'https://dev.to', icon: '📝' },
    { title: 'Twitter / X', url: 'https://x.com', icon: '🐦' },
    { title: 'YouTube', url: 'https://youtube.com', icon: '🎬' }
  ];

  const stmt = db.prepare(`
    INSERT OR IGNORE INTO links (id, user_id, title, url, icon, position, clicks)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  demoLinks.forEach((link, i) => {
    stmt.run(uuidv4(), userId, link.title, link.url, link.icon, i, Math.floor(Math.random() * 100));
  });

  console.log('✅ Seed concluído!');
  console.log('📧 Login: demo / 123456');
  console.log('🔗 Perfil público: http://localhost:3000/demo');
}

seed().catch(console.error);
