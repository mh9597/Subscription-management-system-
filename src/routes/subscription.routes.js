const router = require('express').Router();
const auth = require('../middleware/auth.middleware');
const { getSubscriptions, createSubscription } = require('../controllers/subscription.controller');

router.get('/', auth, getSubscriptions);     // protected
router.post('/', auth, createSubscription);  // protected

module.exports = router;
