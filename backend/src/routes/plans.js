const express = require("express");
const router = express.Router();
const { getPlans, createPlan, updatePlan, deletePlan } = require("../controllers/planController");
const { protect } = require("../middleware/auth");

router.get("/", protect, getPlans);
router.post("/", protect, createPlan);
router.put("/:id", protect, updatePlan);
router.delete("/:id", protect, deletePlan);

module.exports = router;
