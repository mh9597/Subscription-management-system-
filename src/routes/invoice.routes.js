const router = require('express').Router();
const auth = require('../middleware/auth.middleware');
const { getInvoices, getInvoiceById, downloadInvoice } = require('../controllers/invoice.controller');

router.get('/', auth, getInvoices);         // GET all invoices
router.get('/:id/download', auth, downloadInvoice); // GET downloadable invoice payload
router.get('/:id', auth, getInvoiceById);   // GET single invoice (from Vraj)

module.exports = router;
