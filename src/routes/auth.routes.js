const router = require('express').Router();
const auth = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');
const {
  signup,
  login,
  me,
  updateProfile,
  changePassword,
  updateUserRole,
} = require('../controllers/auth.controller');

router.post('/signup', signup);
router.post('/login', login);
router.get('/me', auth, me);
router.patch('/profile', auth, updateProfile);
router.patch('/password', auth, changePassword);
router.patch('/role/:userId', auth, requireRole('admin', 'internal_user'), updateUserRole);

module.exports = router;
