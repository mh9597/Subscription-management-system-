const express = require("express");
const router = express.Router();
const { getStats, getUsersList } = require("../controllers/dashboardController");
const { protect } = require("../middleware/auth");

router.get("/", protect, getStats);
router.get("/users", protect, getUsersList);

module.exports = router;
