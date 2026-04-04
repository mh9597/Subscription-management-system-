const router = require('express').Router();
const auth = require('../middleware/auth.middleware');
const { getProducts, createProduct, updateProduct, deleteProduct } = require('../controllers/product.controller');

// GET  /api/products
router.get('/', auth, getProducts);

// POST /api/products
router.post('/', auth, createProduct);

// PUT  /api/products/:id
router.put('/:id', auth, updateProduct);

// DELETE /api/products/:id
router.delete('/:id', auth, deleteProduct);

module.exports = router;
