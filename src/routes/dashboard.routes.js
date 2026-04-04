const router = require('express').Router();
const auth = require('../middleware/auth.middleware');
const { getStats, getUsersList } = require('../controllers/dashboard.controller');

router.get('/', auth, getStats);          // GET dashboard stats
router.get('/users', auth, getUsersList); // GET users list

module.exports = router;
