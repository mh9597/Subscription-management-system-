const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

// GET /api/taxes
const getTaxes = async (req, res) => {
  try {
    const taxes = await prisma.tax.findMany({ orderBy: { createdAt: "desc" } });
    return res.json({ data: taxes, message: "Taxes fetched" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ data: null, message: "Server error" });
  }
};

// POST /api/taxes
const createTax = async (req, res) => {
  try {
    const { name, percentage, type, isActive } = req.body;
    if (!name || percentage === undefined) {
      return res.status(400).json({ data: null, message: "name and percentage are required" });
    }
    const tax = await prisma.tax.create({
      data: {
        name,
        percentage: parseFloat(percentage),
        type: type || "GST",
        isActive: isActive !== undefined ? isActive : true,
      },
    });
    return res.status(201).json({ data: tax, message: "Tax created" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ data: null, message: "Server error" });
  }
};

// PUT /api/taxes/:id
const updateTax = async (req, res) => {
  try {
    const { name, percentage, type, isActive } = req.body;
    const tax = await prisma.tax.update({
      where: { id: req.params.id },
      data: {
        ...(name && { name }),
        ...(percentage !== undefined && { percentage: parseFloat(percentage) }),
        ...(type && { type }),
        ...(isActive !== undefined && { isActive }),
      },
    });
    return res.json({ data: tax, message: "Tax updated" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ data: null, message: "Server error" });
  }
};

// DELETE /api/taxes/:id
const deleteTax = async (req, res) => {
  try {
    await prisma.tax.delete({ where: { id: req.params.id } });
    return res.json({ data: null, message: "Tax deleted" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ data: null, message: "Server error" });
  }
};

// PATCH /api/taxes/:id/toggle
const toggleTax = async (req, res) => {
  try {
    const tax = await prisma.tax.findUnique({ where: { id: req.params.id } });
    if (!tax) return res.status(404).json({ data: null, message: "Tax not found" });
    const updated = await prisma.tax.update({
      where: { id: req.params.id },
      data: { isActive: !tax.isActive },
    });
    return res.json({ data: updated, message: "Tax toggled" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ data: null, message: "Server error" });
  }
};

module.exports = { getTaxes, createTax, updateTax, deleteTax, toggleTax };
