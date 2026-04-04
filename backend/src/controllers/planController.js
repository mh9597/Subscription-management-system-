const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

// GET /api/plans
const getPlans = async (req, res) => {
  try {
    const plans = await prisma.plan.findMany({ orderBy: { createdAt: "desc" } });
    return res.status(200).json({ data: plans, message: "Plans fetched" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ data: null, message: "Server error" });
  }
};

// POST /api/plans
const createPlan = async (req, res) => {
  try {
    const { name, price, billingPeriod, startDate, endDate, features } = req.body;

    if (!name || !price || !billingPeriod || !startDate || !endDate) {
      return res.status(400).json({ data: null, message: "name, price, billingPeriod, startDate, endDate are required" });
    }

    const plan = await prisma.plan.create({
      data: {
        name,
        price: parseFloat(price),
        billingPeriod,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        features: features || "",
      },
    });

    return res.status(201).json({ data: plan, message: "Plan created" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ data: null, message: "Server error" });
  }
};

// PUT /api/plans/:id
const updatePlan = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, price, billingPeriod, startDate, endDate, features } = req.body;

    const plan = await prisma.plan.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(price && { price: parseFloat(price) }),
        ...(billingPeriod && { billingPeriod }),
        ...(startDate && { startDate: new Date(startDate) }),
        ...(endDate && { endDate: new Date(endDate) }),
        ...(features !== undefined && { features }),
      },
    });

    return res.status(200).json({ data: plan, message: "Plan updated" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ data: null, message: "Server error" });
  }
};

// DELETE /api/plans/:id
const deletePlan = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.plan.delete({ where: { id } });
    return res.status(200).json({ data: null, message: "Plan deleted" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ data: null, message: "Server error" });
  }
};

module.exports = { getPlans, createPlan, updatePlan, deletePlan };
