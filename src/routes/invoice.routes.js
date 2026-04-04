const router = require('express').Router();
const auth = require('../middleware/auth.middleware');
const { getInvoices, getInvoiceById } = require('../controllers/invoice.controller');

router.get('/', auth, getInvoices);         // GET all invoices
router.get('/:id', auth, getInvoiceById);   // GET single invoice (from Vraj)

module.exports = router;
