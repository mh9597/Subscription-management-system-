const router = require('express').Router();
const auth = require('../middleware/auth.middleware');
const { getSubscriptions, createSubscription, cancelSubscription } = require('../controllers/subscription.controller');

router.get('/', auth, getSubscriptions);              // protected
router.post('/', auth, createSubscription);           // protected
router.patch('/:id/cancel', auth, cancelSubscription); // protected

module.exports = router;

