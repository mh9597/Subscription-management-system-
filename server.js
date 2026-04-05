const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();

// ── Security headers (helmet) ──────────────────────────────
app.use(helmet());

// ── CORS — allow both Manan's frontend ports ──────────────
const defaultOrigins = [
  'http://localhost:3000',
  'http://localhost:3001',
  'http://localhost:3100',
  'http://localhost:5173',
  'http://localhost:4173',
];
const envOrigins = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map((v) => v.trim())
  .filter(Boolean);
const allowedOrigins = [...new Set([...defaultOrigins, ...envOrigins])];
app.use(cors({
  origin: (origin, callback) => {
    // Allow Postman / curl (no origin) and listed origins
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error(`CORS: origin ${origin} not allowed`));
    }
  },
  credentials: true,
}));

// ── Body parsing — 10kb limit prevents JSON bomb ──────────
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: false, limit: '10kb' }));

// ── Rate limiting ─────────────────────────────────────────
// Auth endpoints: 20 attempts per 15 min (brute-force protection)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { data: null, message: 'Too many attempts. Try again in 15 minutes.' },
});

// General API: 100 req/min per IP
const generalLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { data: null, message: 'Too many requests. Slow down.' },
});

app.use('/api/', generalLimiter);
app.use('/api/auth', authLimiter);

// ── Health check ──────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.status(200).json({ data: 'Server running', message: 'OK' });
});

// ── Routes ────────────────────────────────────────────────
app.use('/api/auth', require('./src/routes/auth.routes'));
app.use('/api/products', require('./src/routes/product.routes'));
app.use('/api/plans', require('./src/routes/plan.routes'));
app.use('/api/subscriptions', require('./src/routes/subscription.routes'));
app.use('/api/invoices', require('./src/routes/invoice.routes'));
app.use('/api/payments', require('./src/routes/payment.routes'));
app.use('/api/dashboard', require('./src/routes/dashboard.routes'));
app.use('/api/discounts', require('./src/routes/discount.routes'));
app.use('/api/taxes', require('./src/routes/tax.routes'));

// ── 404 handler ───────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ data: null, message: 'Route not found' });
});

// ── Global error handler — never leak stack traces ────────
app.use((err, req, res, next) => {
  const isDev = process.env.NODE_ENV !== 'production';
  console.error(`[ERROR] ${err.message}`);
  res.status(err.status || 500).json({
    data: null,
    message: isDev ? err.message : 'Internal server error',
  });
});

// ── Start ─────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(`🚀 SubTrack server running on http://localhost:${PORT}`);
  console.log(`   Health: http://localhost:${PORT}/api/health`);
  console.log(`   ENV: ${process.env.NODE_ENV || 'development'}`);
});

// Graceful shutdown
const shutdown = () => {
  console.log('\n🛑 Shutting down gracefully...');
  server.close(() => process.exit(0));
};
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

module.exports = app;
