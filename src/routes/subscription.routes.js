const router = require('express').Router();
const auth = require('../middleware/auth.middleware');
const { getSubscriptions, createSubscription, cancelSubscription } = require('../controllers/subscription.controller');

// GET  /api/subscriptions
router.get('/', auth, getSubscriptions);

// POST /api/subscriptions
router.post('/', auth, createSubscription);

// PATCH /api/subscriptions/:id/cancel
router.patch('/:id/cancel', auth, cancelSubscription);

module.exports = router;
