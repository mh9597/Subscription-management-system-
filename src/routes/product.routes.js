const router = require('express').Router();
const auth = require('../middleware/auth.middleware');
const { getProducts, createProduct, updateProduct, deleteProduct } = require('../controllers/product.controller');

router.get('/', getProducts);              // public
router.post('/', auth, createProduct);     // protected
router.put('/:id', auth, updateProduct);   // protected
router.delete('/:id', auth, deleteProduct);// protected

module.exports = router;
