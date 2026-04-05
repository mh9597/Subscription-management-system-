const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/db');
const { sendError } = require('../config/errorHelper');
const { ROLES, normalizeRole } = require('../utils/roles');

const getJwtSecret = () => {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  if (process.env.NODE_ENV !== 'production') return 'dev-jwt-secret';
  return null;
};

// POST /api/auth/signup
const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password)
      return sendError(res, 400, 'All fields are required.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return sendError(res, 400, 'Invalid email format.');
    if (password.length < 6)
      return sendError(res, 400, 'Password must be at least 6 characters.');

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return sendError(res, 400, 'Email already in use.');

    const hashed = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { name, email, password: hashed, role: ROLES.CUSTOMER },
    });

    const secret = getJwtSecret();
    if (!secret) return sendError(res, 500, 'Server misconfiguration: JWT secret missing.');

    const token = jwt.sign(
      { userId: user.id, email: user.email, role: normalizeRole(user.role) },
      secret,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      data: {
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: normalizeRole(user.role),
        },
      },
      message: 'Signup successful',
    });
  } catch (err) {
    sendError(res, 500, 'Server error', err);
  }
};

// POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return sendError(res, 400, 'Email and password are required.');

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return sendError(res, 404, 'User not found.');

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return sendError(res, 401, 'Invalid credentials.');

    const secret = getJwtSecret();
    if (!secret) return sendError(res, 500, 'Server misconfiguration: JWT secret missing.');

    const token = jwt.sign(
      { userId: user.id, email: user.email, role: normalizeRole(user.role) },
      secret,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.status(200).json({
      data: {
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: normalizeRole(user.role),
        },
      },
      message: 'Login successful',
    });
  } catch (err) {
    sendError(res, 500, 'Server error', err);
  }
};

// GET /api/auth/me — protected
const me = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    });
    if (!user) return sendError(res, 404, 'User not found.');
    res.status(200).json({
      data: { ...user, role: normalizeRole(user.role) },
      message: 'User fetched successfully',
    });
  } catch (err) {
    sendError(res, 500, 'Server error', err);
  }
};

// PATCH /api/auth/profile — protected
const updateProfile = async (req, res) => {
  try {
    const { name, email } = req.body;
    if (!name && !email)
      return sendError(res, 400, 'Provide at least name or email to update.');

    if (email) {
      const existing = await prisma.user.findFirst({
        where: { email, NOT: { id: req.user.userId } },
      });
      if (existing) return sendError(res, 400, 'Email already in use.');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
        return sendError(res, 400, 'Invalid email format.');
    }

    const user = await prisma.user.update({
      where: { id: req.user.userId },
      data: { ...(name && { name }), ...(email && { email }) },
      select: { id: true, name: true, email: true, role: true },
    });

    res.status(200).json({
      data: { ...user, role: normalizeRole(user.role) },
      message: 'Profile updated successfully',
    });
  } catch (err) {
    sendError(res, 500, 'Server error', err);
  }
};

// PATCH /api/auth/password — protected
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword)
      return sendError(res, 400, 'currentPassword and newPassword are required.');
    if (newPassword.length < 6)
      return sendError(res, 400, 'New password must be at least 6 characters.');

    const user = await prisma.user.findUnique({ where: { id: req.user.userId } });
    if (!user) return sendError(res, 404, 'User not found.');

    const valid = await bcrypt.compare(currentPassword, user.password);
    if (!valid) return sendError(res, 401, 'Current password is incorrect.');

    const hashed = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: req.user.userId },
      data: { password: hashed },
    });

    res.status(200).json({ data: null, message: 'Password changed successfully' });
  } catch (err) {
    sendError(res, 500, 'Server error', err);
  }
};

// PATCH /api/auth/role/:userId - protected (admin/internal_user)
const updateUserRole = async (req, res) => {
  try {
    const { userId } = req.params;
    const role = normalizeRole(req.body?.role);
    const allowed = [ROLES.CUSTOMER, ROLES.ADMIN, ROLES.INTERNAL_USER];

    if (!allowed.includes(role)) {
      return sendError(res, 400, `role must be one of: ${allowed.join(', ')}`);
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: { role },
      select: { id: true, name: true, email: true, role: true, updatedAt: true },
    });

    return res.status(200).json({
      data: { ...user, role: normalizeRole(user.role) },
      message: 'User role updated successfully',
    });
  } catch (err) {
    if (err.code === 'P2025') return sendError(res, 404, 'User not found.');
    return sendError(res, 500, 'Server error', err);
  }
};

module.exports = { signup, login, me, updateProfile, changePassword, updateUserRole };
