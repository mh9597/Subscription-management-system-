const prisma = require('../config/db');
const { sendError } = require('../config/errorHelper');

// GET /api/subscriptions — protected
const getSubscriptions = async (req, res) => {
  try {
    const subscriptions = await prisma.subscription.findMany({
      include: {
        user: { select: { id: true, name: true, email: true, role: true } },
        plan: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    res.status(200).json({ data: subscriptions, message: 'Subscriptions fetched successfully' });
  } catch (err) {
    sendError(res, 500, 'Server error', err);
  }
};

// POST /api/subscriptions — protected
const createSubscription = async (req, res) => {
  try {
    const { userId, planId, startDate, endDate } = req.body;
    if (!userId || !planId || !startDate || !endDate)
      return sendError(res, 400, 'userId, planId, startDate and endDate are required.');

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return sendError(res, 404, 'User not found.');

    const plan = await prisma.plan.findUnique({ where: { id: planId } });
    if (!plan) return sendError(res, 404, 'Plan not found.');

    const subscription = await prisma.subscription.create({
      data: {
        userId,
        planId,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        status: 'active',
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
        plan: true,
      },
    });

    // TODO: Vraj will add invoice generation here

    res.status(201).json({ data: subscription, message: 'Subscription created successfully' });
  } catch (err) {
    sendError(res, 500, 'Server error', err);
  }
};

module.exports = { getSubscriptions, createSubscription };
