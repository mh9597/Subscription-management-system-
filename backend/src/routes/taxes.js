const express = require("express");
const router = express.Router();
const { getTaxes, createTax, updateTax, deleteTax, toggleTax } = require("../controllers/taxController");
const { protect, adminOnly } = require("../middleware/auth");

router.get("/", protect, getTaxes);
router.post("/", protect, adminOnly, createTax);
router.put("/:id", protect, adminOnly, updateTax);
router.delete("/:id", protect, adminOnly, deleteTax);
router.patch("/:id/toggle", protect, adminOnly, toggleTax);

module.exports = router;
