const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer <token>

  if (!token) {
    return res.status(401).json({ data: null, message: 'No token provided.' });
  }

  // Guard: ensure JWT_SECRET is configured
  if (!process.env.JWT_SECRET) {
    console.error('[CRITICAL] JWT_SECRET is not set in environment!');
    return res.status(500).json({ data: null, message: 'Server misconfiguration.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    // Distinguish expired vs invalid
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ data: null, message: 'Token expired. Please log in again.' });
    }
    return res.status(401).json({ data: null, message: 'Invalid token.' });
  }
};

module.exports = authMiddleware;
