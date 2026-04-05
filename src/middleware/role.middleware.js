const requireRole = (...allowedRoles) => (req, res, next) => {
  const role = String(req.user?.role || '').toLowerCase();
  const normalizedAllowed = allowedRoles.map((r) => String(r).toLowerCase());

  if (!normalizedAllowed.includes(role)) {
    return res.status(403).json({ data: null, message: 'Forbidden: insufficient permissions.' });
  }

  return next();
};

module.exports = { requireRole };
