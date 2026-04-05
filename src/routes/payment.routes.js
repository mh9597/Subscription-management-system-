const router = require('express').Router();
const auth = require('../middleware/auth.middleware');
const {
  getPayments,
  getPaymentById,
  createPayment,
  getPaymentMethods,
  getPaymentMethodById,
  createPaymentMethod,
  updatePaymentMethod,
  deletePaymentMethod,
  getBankAccounts,
  getBankAccountById,
  createBankAccount,
  updateBankAccount,
  deleteBankAccount,
} = require('../controllers/payment.controller');

router.get('/methods', auth, getPaymentMethods);
router.post('/methods', auth, createPaymentMethod);
router.get('/methods/:id', auth, getPaymentMethodById);
router.put('/methods/:id', auth, updatePaymentMethod);
router.delete('/methods/:id', auth, deletePaymentMethod);

router.get('/bank-accounts', auth, getBankAccounts);
router.post('/bank-accounts', auth, createBankAccount);
router.get('/bank-accounts/:id', auth, getBankAccountById);
router.put('/bank-accounts/:id', auth, updateBankAccount);
router.delete('/bank-accounts/:id', auth, deleteBankAccount);

router.get('/', auth, getPayments);
router.post('/', auth, createPayment);
router.get('/:id', auth, getPaymentById);

module.exports = router;
