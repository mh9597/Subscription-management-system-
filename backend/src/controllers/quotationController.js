const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

// GET /api/quotation-templates
const getTemplates = async (req, res) => {
  try {
    const templates = await prisma.quotationTemplate.findMany({
      include: {
        plan: true,
        lines: { include: { plan: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return res.json({ data: templates, message: "Templates fetched" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ data: null, message: "Server error" });
  }
};

// GET /api/quotation-templates/:id
const getTemplate = async (req, res) => {
  try {
    const template = await prisma.quotationTemplate.findUnique({
      where: { id: req.params.id },
      include: {
        plan: true,
        lines: { include: { plan: true } },
      },
    });
    if (!template) return res.status(404).json({ data: null, message: "Template not found" });
    return res.json({ data: template, message: "Template fetched" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ data: null, message: "Server error" });
  }
};

// POST /api/quotation-templates
const createTemplate = async (req, res) => {
  try {
    const { name, validityDays, planId, lines } = req.body;
    if (!name) {
      return res.status(400).json({ data: null, message: "name is required" });
    }
    const template = await prisma.quotationTemplate.create({
      data: {
        name,
        validityDays: parseInt(validityDays || 30),
        planId: planId || null,
        lines: lines?.length
          ? {
              create: lines.map((l) => ({
                planId: l.planId || null,
                description: l.description || "",
                quantity: parseInt(l.quantity || 1),
                unitPrice: parseFloat(l.unitPrice || 0),
              })),
            }
          : undefined,
      },
      include: {
        plan: true,
        lines: { include: { plan: true } },
      },
    });
    return res.status(201).json({ data: template, message: "Template created" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ data: null, message: "Server error" });
  }
};

// PUT /api/quotation-templates/:id
const updateTemplate = async (req, res) => {
  try {
    const { name, validityDays, planId } = req.body;
    const template = await prisma.quotationTemplate.update({
      where: { id: req.params.id },
      data: {
        ...(name && { name }),
        ...(validityDays !== undefined && { validityDays: parseInt(validityDays) }),
        ...(planId !== undefined && { planId: planId || null }),
      },
      include: {
        plan: true,
        lines: { include: { plan: true } },
      },
    });
    return res.json({ data: template, message: "Template updated" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ data: null, message: "Server error" });
  }
};

// DELETE /api/quotation-templates/:id
const deleteTemplate = async (req, res) => {
  try {
    await prisma.quotationTemplate.delete({ where: { id: req.params.id } });
    return res.json({ data: null, message: "Template deleted" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ data: null, message: "Server error" });
  }
};

module.exports = { getTemplates, getTemplate, createTemplate, updateTemplate, deleteTemplate };
