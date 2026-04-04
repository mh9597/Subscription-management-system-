const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

// GET /api/discounts
const getDiscounts = async (req, res) => {
  try {
    const discounts = await prisma.discount.findMany({ orderBy: { createdAt: "desc" } });
    return res.json({ data: discounts, message: "Discounts fetched" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ data: null, message: "Server error" });
  }
};

// POST /api/discounts  — Admin only (enforced via route middleware)
const createDiscount = async (req, res) => {
  try {
    const { name, type, value, minPurchase, minQuantity, startDate, endDate, limitUsage, appliesTo } = req.body;
    if (!name || !type || value === undefined || !startDate || !endDate) {
      return res.status(400).json({ data: null, message: "name, type, value, startDate, endDate are required" });
    }
    if (!["fixed", "percentage"].includes(type)) {
      return res.status(400).json({ data: null, message: "type must be 'fixed' or 'percentage'" });
    }
    if (type === "percentage" && (parseFloat(value) < 0 || parseFloat(value) > 100)) {
      return res.status(400).json({ data: null, message: "Percentage value must be between 0 and 100" });
    }
    const discount = await prisma.discount.create({
      data: {
        name,
        type,
        value: parseFloat(value),
        minPurchase: parseFloat(minPurchase || 0),
        minQuantity: parseInt(minQuantity || 1),
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        limitUsage: parseInt(limitUsage || 0),
        appliesTo: appliesTo || "Both",
      },
    });
    return res.status(201).json({ data: discount, message: "Discount created" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ data: null, message: "Server error" });
  }
};

// PUT /api/discounts/:id  — Admin only
const updateDiscount = async (req, res) => {
  try {
    const { name, type, value, minPurchase, minQuantity, startDate, endDate, limitUsage, appliesTo } = req.body;
    const discount = await prisma.discount.update({
      where: { id: req.params.id },
      data: {
        ...(name && { name }),
        ...(type && { type }),
        ...(value !== undefined && { value: parseFloat(value) }),
        ...(minPurchase !== undefined && { minPurchase: parseFloat(minPurchase) }),
        ...(minQuantity !== undefined && { minQuantity: parseInt(minQuantity) }),
        ...(startDate && { startDate: new Date(startDate) }),
        ...(endDate && { endDate: new Date(endDate) }),
        ...(limitUsage !== undefined && { limitUsage: parseInt(limitUsage) }),
        ...(appliesTo && { appliesTo }),
      },
    });
    return res.json({ data: discount, message: "Discount updated" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ data: null, message: "Server error" });
  }
};

// DELETE /api/discounts/:id  — Admin only
const deleteDiscount = async (req, res) => {
  try {
    await prisma.discount.delete({ where: { id: req.params.id } });
    return res.json({ data: null, message: "Discount deleted" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ data: null, message: "Server error" });
  }
};

module.exports = { getDiscounts, createDiscount, updateDiscount, deleteDiscount };
