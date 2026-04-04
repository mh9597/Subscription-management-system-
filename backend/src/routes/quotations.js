const express = require("express");
const router = express.Router();
const { getTemplates, getTemplate, createTemplate, updateTemplate, deleteTemplate } = require("../controllers/quotationController");
const { protect } = require("../middleware/auth");

router.get("/", protect, getTemplates);
router.get("/:id", protect, getTemplate);
router.post("/", protect, createTemplate);
router.put("/:id", protect, updateTemplate);
router.delete("/:id", protect, deleteTemplate);

module.exports = router;
