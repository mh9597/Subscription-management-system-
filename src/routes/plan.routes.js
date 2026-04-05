const router = require('express').Router();
const auth = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');
const { getPlans, getPlanById, createPlan } = require('../controllers/plan.controller');

router.get('/', getPlans);              // GET  /api/plans  (public)
router.get('/:id', getPlanById);        // GET  /api/plans/:id (public)
router.post('/', auth, requireRole('admin', 'internal_user'), createPlan);     // POST /api/plans (admin/internal_user)

module.exports = router;
