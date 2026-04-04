const prisma = require('../config/prisma');

const getPlans = async (req, res) => {
  try {
    const plans = await prisma.plan.findMany({ include: { product: true } });
    res.status(200).json({ data: plans, message: 'OK' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch plans', error: err.message });
  }
};

const createPlan = async (req, res) => {
  try {
    const { name, price, billingCycle, features, productId } = req.body;
    if (!name || !price || !billingCycle || !productId)
      return res.status(400).json({ message: 'name, price, billingCycle and productId are required.' });

    const plan = await prisma.plan.create({
      data: { name, price: parseFloat(price), billingCycle, features: features || [], productId },
    });
    res.status(201).json({ data: plan, message: 'OK' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create plan', error: err.message });
  }
};

module.exports = { getPlans, createPlan };
