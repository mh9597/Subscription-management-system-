const router = require('express').Router();
const auth = require('../middleware/auth.middleware');
const { getTaxes, createTax, updateTax, deleteTax } = require('../controllers/tax.controller');

router.get('/', getTaxes);               // public
router.post('/', auth, createTax);       // protected
router.put('/:id', auth, updateTax);     // protected
router.delete('/:id', auth, deleteTax);  // protected

module.exports = router;
