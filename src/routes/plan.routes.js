const router = require('express').Router();
const auth = require('../middleware/auth.middleware');
const { getPlans, createPlan } = require('../controllers/plan.controller');

router.get('/', getPlans);            // public
router.post('/', auth, createPlan);   // protected

module.exports = router;
