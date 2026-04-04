const router = require('express').Router();
const auth = require('../middleware/auth.middleware');
const { getInvoices } = require('../controllers/invoice.controller');

router.get('/', auth, getInvoices);  // protected

module.exports = router;
