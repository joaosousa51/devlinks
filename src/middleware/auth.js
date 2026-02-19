const jwt = require('jsonwebtoken');

function authMiddleware(req, res, next) {
  // Check Authorization header first, then cookie
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ')
    ? authHeader.slice(7)
    : req.cookies?.token;

  if (!token) {
    // If it's an API request, return 401
    if (req.path.startsWith('/api/')) {
      return res.status(401).json({ error: 'Token de autenticação não fornecido' });
    }
    // Otherwise redirect to login
    return res.redirect('/login');
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    if (req.path.startsWith('/api/')) {
      return res.status(401).json({ error: 'Token inválido ou expirado' });
    }
    res.clearCookie('token');
    return res.redirect('/login');
  }
}

function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ')
    ? authHeader.slice(7)
    : req.cookies?.token;

  if (token) {
    try {
      req.user = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      // Token invalid, continue without auth
    }
  }
  next();
}

module.exports = { authMiddleware, optionalAuth };
