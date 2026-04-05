const router = require('express').Router();
const auth = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');
const {
  getDiscounts,
  getDiscountEligibility,
  createDiscount,
  updateDiscount,
  deleteDiscount,
} = require('../controllers/discount.controller');

router.get('/', getDiscounts);
router.get('/eligibility', auth, getDiscountEligibility);
router.post('/', auth, requireRole('admin', 'internal_user'), createDiscount);
router.put('/:id', auth, requireRole('admin', 'internal_user'), updateDiscount);
router.delete('/:id', auth, requireRole('admin', 'internal_user'), deleteDiscount);

module.exports = router;
