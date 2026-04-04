const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/db');
const { sendError } = require('../config/errorHelper');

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
      data: { name, email, password: hashed },
    });

    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      data: { token, user: { id: user.id, name: user.name, email: user.email, role: user.role } },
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

    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.status(200).json({
      data: { token, user: { id: user.id, name: user.name, email: user.email, role: user.role } },
      message: 'Login successful',
    });
  } catch (err) {
    sendError(res, 500, 'Server error', err);
  }
};

module.exports = { signup, login };
