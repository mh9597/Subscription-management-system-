const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const {
  getRevenueSummary,
  getSubscriptionStats,
  getTopCustomers,
  getMonthlyRevenue,
} = require("../controllers/reportsController");

router.get("/revenue-summary", protect, getRevenueSummary);
router.get("/subscription-stats", protect, getSubscriptionStats);
router.get("/top-customers", protect, getTopCustomers);
router.get("/monthly-revenue", protect, getMonthlyRevenue);

module.exports = router;
