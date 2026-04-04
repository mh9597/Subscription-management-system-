const router = require('express').Router();
const auth = require('../middleware/auth.middleware');
const { getPayments, createPayment } = require('../controllers/payment.controller');

router.get('/', auth, getPayments);    // GET all payments (from Vraj)
router.post('/', auth, createPayment); // POST create payment

module.exports = router;
