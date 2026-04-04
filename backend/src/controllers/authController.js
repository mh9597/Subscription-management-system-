const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

// POST /api/auth/register
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ data: null, message: "All fields are required" });
    }

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>]).{9,}$/;
    if (!passwordRegex.test(password)) {
      return res.status(400).json({ data: null, message: "Password must be > 8 characters, contain an uppercase letter, a lowercase letter, and a special character." });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(400).json({ data: null, message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { name, email, password: hashedPassword },
    });

    const token = generateToken(user);
    return res.status(201).json({
      data: { user: { id: user.id, name: user.name, email: user.email, role: user.role }, token },
      message: "Registered successfully",
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ data: null, message: "Server error" });
  }
};

// POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ data: null, message: "Email and password required" });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(400).json({ data: null, message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ data: null, message: "Invalid credentials" });
    }

    const token = generateToken(user);
    return res.status(200).json({
      data: { user: { id: user.id, name: user.name, email: user.email, role: user.role }, token },
      message: "Login successful",
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ data: null, message: "Server error" });
  }
};

// GET /api/auth/me
const me = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, name: true, email: true, role: true },
    });
    return res.status(200).json({ data: user, message: "User fetched" });
  } catch (err) {
    return res.status(500).json({ data: null, message: "Server error" });
  }
};

// POST /api/auth/forgot-password
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ data: null, message: "Email required" });

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      // Don't leak if user exists
      return res.status(200).json({ data: null, message: "If an account exists, a reset link has been created." });
    }

    // Since we lack email servers, we use a signed token sent to the frontend for dev
    const resetToken = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: "15m" });

    // Mock sending email
    return res.status(200).json({ 
      data: { resetToken }, 
      message: "If an account exists, a reset link has been created." 
    });
  } catch (err) {
    return res.status(500).json({ data: null, message: "Server error" });
  }
};

// POST /api/auth/reset-password
const resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) return res.status(400).json({ data: null, message: "Token and new password required" });

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>]).{9,}$/;
    if (!passwordRegex.test(newPassword)) {
      return res.status(400).json({ data: null, message: "Password must be > 8 characters, contain an uppercase letter, a lowercase letter, and a special character." });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!decoded.id) return res.status(400).json({ data: null, message: "Invalid token" });

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: decoded.id },
      data: { password: hashedPassword }
    });

    return res.status(200).json({ data: null, message: "Password has been reset successfully." });
  } catch (err) {
    return res.status(400).json({ data: null, message: "Invalid or expired token." });
  }
};

module.exports = { register, login, me, forgotPassword, resetPassword };
