const prisma = require('../config/prisma');

const getSubscriptions = async (req, res) => {
  try {
    const subscriptions = await prisma.subscription.findMany({
      where: { userId: req.user.userId },
      include: { plan: { include: { product: true } }, invoices: true },
    });
    res.status(200).json({ data: subscriptions, message: 'OK' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch subscriptions', error: err.message });
  }
};

const createSubscription = async (req, res) => {
  try {
    const { planId } = req.body;
    if (!planId) return res.status(400).json({ message: 'planId is required.' });

    const plan = await prisma.plan.findUnique({ where: { id: planId } });
    if (!plan) return res.status(404).json({ message: 'Plan not found.' });

    const startDate = new Date();
    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + (plan.billingCycle === 'ANNUAL' ? 12 : 1));

    const subscription = await prisma.subscription.create({
      data: {
        userId: req.user.userId,
        planId,
        startDate,
        endDate,
        status: 'ACTIVE',
        // Auto-create invoice
        invoices: {
          create: {
            amount: plan.price,
            tax: 0,
            total: plan.price,
            status: 'PENDING',
            dueDate: endDate,
          },
        },
      },
      include: { invoices: true },
    });

    res.status(201).json({ data: subscription, message: 'OK' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create subscription', error: err.message });
  }
};

const cancelSubscription = async (req, res) => {
  try {
    const { id } = req.params;
    const subscription = await prisma.subscription.update({
      where: { id },
      data: { status: 'CANCELLED' },
    });
    res.status(200).json({ data: subscription, message: 'Subscription cancelled.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to cancel subscription', error: err.message });
  }
};

module.exports = { getSubscriptions, createSubscription, cancelSubscription };
