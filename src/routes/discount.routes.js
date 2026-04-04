const router = require('express').Router();
const auth = require('../middleware/auth.middleware');
const { getDiscounts, createDiscount, updateDiscount, deleteDiscount } = require('../controllers/discount.controller');

router.get('/', getDiscounts);               // public
router.post('/', auth, createDiscount);      // protected
router.put('/:id', auth, updateDiscount);    // protected
router.delete('/:id', auth, deleteDiscount); // protected

module.exports = router;
