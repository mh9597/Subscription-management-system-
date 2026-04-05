const router = require('express').Router();
const auth = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');
const { getStats, getCalendarData, getUsersList } = require('../controllers/dashboard.controller');

router.get('/', auth, getStats);          // GET dashboard stats
router.get('/calendar', auth, getCalendarData); // GET calendar events
router.get('/users', auth, requireRole('admin', 'internal_user'), getUsersList); // GET users list

module.exports = router;
