const ROLES = Object.freeze({
  CUSTOMER: 'customer',
  ADMIN: 'admin',
  INTERNAL_USER: 'internal_user',
});

const normalizeRole = (role) => {
  const normalized = String(role || '').trim().toLowerCase();
  if (!normalized) return ROLES.CUSTOMER;
  if (normalized === 'user') return ROLES.CUSTOMER;
  if (Object.values(ROLES).includes(normalized)) return normalized;
  return ROLES.CUSTOMER;
};

const hasRole = (role, ...allowed) => {
  const normalizedAllowed = allowed.map(normalizeRole);
  return normalizedAllowed.includes(normalizeRole(role));
};

const hasGlobalAccess = (role) => hasRole(role, ROLES.ADMIN, ROLES.INTERNAL_USER);

module.exports = { ROLES, normalizeRole, hasRole, hasGlobalAccess };
