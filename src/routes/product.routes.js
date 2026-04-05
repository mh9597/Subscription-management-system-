const router = require('express').Router();
const auth = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');
const { getProducts, getProductById, createProduct, updateProduct, deleteProduct } = require('../controllers/product.controller');

router.get('/', getProducts);               // GET  /api/products (public)
router.get('/:id', getProductById);         // GET  /api/products/:id (public)
router.post('/', auth, requireRole('admin', 'internal_user'), createProduct);      // POST /api/products (admin/internal_user)
router.put('/:id', auth, requireRole('admin', 'internal_user'), updateProduct);    // PUT  /api/products/:id (admin/internal_user)
router.delete('/:id', auth, requireRole('admin', 'internal_user'), deleteProduct); // DELETE /api/products/:id (admin/internal_user)

module.exports = router;
