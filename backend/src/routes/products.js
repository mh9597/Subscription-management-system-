const express = require("express");
const router = express.Router();
const { getProducts, getProduct, createProduct, updateProduct, deleteProduct, addVariant, deleteVariant } = require("../controllers/productController");
const { protect, adminOnly } = require("../middleware/auth");

router.get("/", protect, getProducts);
router.get("/:id", protect, getProduct);
router.post("/", protect, adminOnly, createProduct);
router.put("/:id", protect, adminOnly, updateProduct);
router.delete("/:id", protect, adminOnly, deleteProduct);
router.post("/:id/variants", protect, adminOnly, addVariant);
router.delete("/variants/:variantId", protect, adminOnly, deleteVariant);

module.exports = router;
