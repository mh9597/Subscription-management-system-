const router = require('express').Router();
const auth = require('../middleware/auth.middleware');
const {
  getSubscriptions,
  getSubscriptionById,
  createSubscription,
  updateSubscription,
  cancelSubscription,
} = require('../controllers/subscription.controller');

router.get('/', auth, getSubscriptions);              // GET  /api/subscriptions
router.post('/', auth, createSubscription);           // POST /api/subscriptions
router.get('/:id', auth, getSubscriptionById);        // GET  /api/subscriptions/:id
router.patch('/:id', auth, updateSubscription);       // PATCH /api/subscriptions/:id
router.patch('/:id/cancel', auth, cancelSubscription); // PATCH /api/subscriptions/:id/cancel

module.exports = router;
