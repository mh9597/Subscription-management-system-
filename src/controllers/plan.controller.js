const prisma = require('../config/db');
const { sendError } = require('../config/errorHelper');

// GET /api/plans — public
const getPlans = async (req, res) => {
  try {
    const plans = await prisma.plan.findMany({ orderBy: { createdAt: 'desc' } });
    res.status(200).json({ data: plans, message: 'Plans fetched successfully' });
  } catch (err) {
    sendError(res, 500, 'Server error', err);
  }
};

// POST /api/plans — protected
const createPlan = async (req, res) => {
  try {
    const { name, price, billingPeriod, startDate, endDate } = req.body;
    if (!name || price == null || !billingPeriod || !startDate || !endDate)
      return sendError(res, 400, 'name, price, billingPeriod, startDate and endDate are required.');

    const plan = await prisma.plan.create({
      data: {
        name,
        price: parseFloat(price),
        billingPeriod,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
      },
    });
    res.status(201).json({ data: plan, message: 'Plan created successfully' });
  } catch (err) {
    sendError(res, 500, 'Server error', err);
  }
};

// GET /api/plans/:id — public
const getPlanById = async (req, res) => {
  try {
    const { id } = req.params;
    const plan = await prisma.plan.findUnique({ where: { id } });
    if (!plan) return sendError(res, 404, 'Plan not found.');
    res.status(200).json({ data: plan, message: 'Plan fetched successfully' });
  } catch (err) {
    sendError(res, 500, 'Server error', err);
  }
};

module.exports = { getPlans, getPlanById, createPlan };

