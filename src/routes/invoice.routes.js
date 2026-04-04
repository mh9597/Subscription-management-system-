const router = require('express').Router();
const auth = require('../middleware/auth.middleware');
const { getInvoices, getInvoiceById } = require('../controllers/invoice.controller');

// GET  /api/invoices
router.get('/', auth, getInvoices);

// GET  /api/invoices/:id
router.get('/:id', auth, getInvoiceById);

module.exports = router;
