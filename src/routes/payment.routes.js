const router = require('express').Router();
const auth = require('../middleware/auth.middleware');
const { createPayment } = require('../controllers/payment.controller');

// POST /api/payments
router.post('/', auth, createPayment);

module.exports = router;
