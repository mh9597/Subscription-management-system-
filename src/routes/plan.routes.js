const router = require('express').Router();
const auth = require('../middleware/auth.middleware');
const { getPlans, createPlan } = require('../controllers/plan.controller');

// GET  /api/plans
router.get('/', auth, getPlans);

// POST /api/plans
router.post('/', auth, createPlan);

module.exports = router;
