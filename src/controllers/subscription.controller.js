const prisma = require('../config/db');
const { sendError } = require('../config/errorHelper');
const { hasGlobalAccess } = require('../utils/roles');

const isAdmin = (req) => hasGlobalAccess(req.user?.role);

// GET /api/subscriptions - protected
const getSubscriptions = async (req, res) => {
  try {
    const where = isAdmin(req) ? {} : { userId: req.user.userId };
    const subscriptions = await prisma.subscription.findMany({
      where,
      include: {
        user: { select: { id: true, name: true, email: true, role: true } },
        plan: true,
        invoices: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    res.status(200).json({ data: subscriptions, message: 'Subscriptions fetched successfully' });
  } catch (err) {
    sendError(res, 500, 'Server error', err);
  }
};

// POST /api/subscriptions - protected
const createSubscription = async (req, res) => {
  try {
    const { userId, planId, startDate, endDate } = req.body;
    const effectiveUserId = isAdmin(req) && userId ? userId : req.user.userId;

    if (!effectiveUserId || !planId || !startDate || !endDate) {
      return sendError(res, 400, 'planId, startDate and endDate are required.');
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    if (!(start < end)) return sendError(res, 400, 'endDate must be after startDate.');

    const user = await prisma.user.findUnique({ where: { id: effectiveUserId } });
    if (!user) return sendError(res, 404, 'User not found.');

    const plan = await prisma.plan.findUnique({ where: { id: planId } });
    if (!plan) return sendError(res, 404, 'Plan not found.');

    const subscription = await prisma.subscription.create({
      data: {
        userId: effectiveUserId,
        planId,
        startDate: start,
        endDate: end,
        status: 'active',
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
        plan: true,
      },
    });

    const invoice = await prisma.invoice.create({
      data: {
        subscriptionId: subscription.id,
        totalAmount: plan.price,
        status: 'pending',
      },
    });

    res.status(201).json({
      data: { ...subscription, invoice },
      message: 'Subscription created successfully',
    });
  } catch (err) {
    sendError(res, 500, 'Server error', err);
  }
};

// PATCH /api/subscriptions/:id - protected
const updateSubscription = async (req, res) => {
  try {
    const { id } = req.params;
    const { planId, startDate, endDate, status } = req.body;

    const existing = await prisma.subscription.findUnique({
      where: { id },
      select: { id: true, userId: true, startDate: true, endDate: true },
    });
    if (!existing) return sendError(res, 404, 'Subscription not found.');
    if (!isAdmin(req) && existing.userId !== req.user.userId) return sendError(res, 403, 'Forbidden.');

    if (planId) {
      const plan = await prisma.plan.findUnique({ where: { id: planId } });
      if (!plan) return sendError(res, 404, 'Plan not found.');
    }

    if (status) {
      const nextStatus = String(status).toLowerCase();
      const allowedStatuses = ['active', 'cancelled', 'paused', 'expired'];
      if (!allowedStatuses.includes(nextStatus)) {
        return sendError(res, 400, `status must be one of: ${allowedStatuses.join(', ')}`);
      }
    }

    const nextStart = startDate ? new Date(startDate) : existing.startDate;
    const nextEnd = endDate ? new Date(endDate) : existing.endDate;
    if (!(nextStart < nextEnd)) return sendError(res, 400, 'endDate must be after startDate.');

    const subscription = await prisma.subscription.update({
      where: { id },
      data: {
        ...(planId && { planId }),
        ...(startDate && { startDate: nextStart }),
        ...(endDate && { endDate: nextEnd }),
        ...(status && { status: String(status).toLowerCase() }),
      },
      include: {
        user: { select: { id: true, name: true, email: true, role: true } },
        plan: true,
        invoices: true,
      },
    });

    res.status(200).json({ data: subscription, message: 'Subscription updated successfully' });
  } catch (err) {
    sendError(res, 500, 'Server error', err);
  }
};

// PATCH /api/subscriptions/:id/cancel - protected
const cancelSubscription = async (req, res) => {
  try {
    const { id } = req.params;

    const existing = await prisma.subscription.findUnique({ where: { id } });
    if (!existing) return sendError(res, 404, 'Subscription not found.');
    if (!isAdmin(req) && existing.userId !== req.user.userId) return sendError(res, 403, 'Forbidden.');
    if (existing.status === 'cancelled') return sendError(res, 400, 'Subscription is already cancelled.');

    const subscription = await prisma.subscription.update({
      where: { id },
      data: { status: 'cancelled' },
      include: {
        user: { select: { id: true, name: true, email: true } },
        plan: true,
      },
    });

    res.status(200).json({ data: subscription, message: 'Subscription cancelled successfully' });
  } catch (err) {
    if (err.code === 'P2025') return sendError(res, 404, 'Subscription not found');
    sendError(res, 500, 'Server error', err);
  }
};

// GET /api/subscriptions/:id - protected
const getSubscriptionById = async (req, res) => {
  try {
    const { id } = req.params;
    const where = isAdmin(req) ? { id } : { id, userId: req.user.userId };
    const subscription = await prisma.subscription.findFirst({
      where,
      include: {
        user: { select: { id: true, name: true, email: true, role: true } },
        plan: true,
        invoices: {
          include: { payments: true },
          orderBy: { createdAt: 'desc' },
        },
      },
    });
    if (!subscription) return sendError(res, 404, 'Subscription not found.');
    res.status(200).json({ data: subscription, message: 'Subscription fetched successfully' });
  } catch (err) {
    sendError(res, 500, 'Server error', err);
  }
};

module.exports = {
  getSubscriptions,
  getSubscriptionById,
  createSubscription,
  updateSubscription,
  cancelSubscription,
};
