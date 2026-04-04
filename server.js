const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({ data: 'Server running', message: 'OK' });
});

// Routes
app.use('/api/auth', require('./src/routes/auth.routes'));
app.use('/api/products', require('./src/routes/product.routes'));
app.use('/api/plans', require('./src/routes/plan.routes'));
app.use('/api/subscriptions', require('./src/routes/subscription.routes'));
app.use('/api/invoices', require('./src/routes/invoice.routes'));
app.use('/api/payments', require('./src/routes/payment.routes'));
app.use('/api/dashboard', require('./src/routes/dashboard.routes'));  // Vraj
app.use('/api/discounts', require('./src/routes/discount.routes'));   // Vraj
app.use('/api/taxes', require('./src/routes/tax.routes'));            // Vraj

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal server error', error: err.message });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 SubTrack server running on http://localhost:${PORT}`);
  console.log(`   Health: http://localhost:${PORT}/api/health`);
});
