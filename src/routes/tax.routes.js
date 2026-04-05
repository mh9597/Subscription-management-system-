const router = require('express').Router();
const auth = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');
const { getTaxes, createTax, updateTax, deleteTax } = require('../controllers/tax.controller');

router.get('/', getTaxes);               // public
router.post('/', auth, requireRole('admin', 'internal_user'), createTax);       // admin/internal_user
router.put('/:id', auth, requireRole('admin', 'internal_user'), updateTax);     // admin/internal_user
router.delete('/:id', auth, requireRole('admin', 'internal_user'), deleteTax);  // admin/internal_user

module.exports = router;
