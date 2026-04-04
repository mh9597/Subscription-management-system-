const router = require('express').Router();
const auth = require('../middleware/auth.middleware');
const { createPayment } = require('../controllers/payment.controller');

router.post('/', auth, createPayment);  // protected

module.exports = router;
