const jwt = require('jsonwebtoken');
const prisma = require('../config/db');

const getJwtSecret = () => {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  if (process.env.NODE_ENV !== 'production') return 'dev-jwt-secret';
  return null;
};

const authMiddleware = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer <token>

  // Enable demo bypass only when explicitly requested.
  if (!token) {
    if (process.env.ALLOW_DEV_AUTH_BYPASS === 'true') {
      try {
        const defaultUser = await prisma.user.findFirst();
        if (!defaultUser) {
          return res.status(401).json({ data: null, message: 'Authentication required.' });
        }

        req.user = { userId: defaultUser.id, email: defaultUser.email, role: defaultUser.role };
        console.log(`[AUTH BYPASS] Auto-logging in as ${defaultUser.email}`);
        return next();
      } catch (err) {
        console.error('[AUTH BYPASS ERROR]', err);
        return res.status(500).json({ data: null, message: 'Auto-login failed.' });
      }
    }

    return res.status(401).json({ data: null, message: 'Authentication required.' });
  }

  // Guard: ensure JWT_SECRET is configured
  const secret = getJwtSecret();
  if (!secret) {
    console.error('[CRITICAL] JWT_SECRET is not set in environment!');
    return res.status(500).json({ data: null, message: 'Server misconfiguration.' });
  }

  try {
    const decoded = jwt.verify(token, secret);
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
