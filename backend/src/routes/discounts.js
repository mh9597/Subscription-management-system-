const express = require("express");
const router = express.Router();
const { getDiscounts, createDiscount, updateDiscount, deleteDiscount } = require("../controllers/discountController");
const { protect, adminOnly } = require("../middleware/auth");

router.get("/", protect, getDiscounts);
router.post("/", protect, adminOnly, createDiscount);
router.put("/:id", protect, adminOnly, updateDiscount);
router.delete("/:id", protect, adminOnly, deleteDiscount);

module.exports = router;
