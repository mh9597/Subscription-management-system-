const router = require('express').Router();
const auth = require('../middleware/auth.middleware');
const { getInvoices, getInvoiceById } = require('../controllers/invoice.controller');

router.get('/', auth, getInvoices);       // protected
router.get('/:id', auth, getInvoiceById); // protected

module.exports = router;

