const prisma = require('../config/db');
const { sendError } = require('../config/errorHelper');
const { getEligibilityFromHistory } = require('../utils/discount');
const { hasGlobalAccess } = require('../utils/roles');

const getDiscounts = async (req, res) => {
  try {
    const discounts = await prisma.discount.findMany({ orderBy: { createdAt: 'desc' } });
    res.status(200).json({ data: discounts, message: 'Discounts fetched successfully' });
  } catch (err) {
    sendError(res, 500, 'Server error', err);
  }
};

// GET /api/discounts/eligibility - protected
const getDiscountEligibility = async (req, res) => {
  try {
    const targetUserId =
      hasGlobalAccess(req.user?.role) && req.query.userId ? req.query.userId : req.user.userId;

    const aggregate = await prisma.payment.aggregate({
      _sum: { amount: true },
      _count: { id: true },
      where: { invoice: { subscription: { userId: targetUserId } } },
    });

    const eligibility = getEligibilityFromHistory({
      totalPaid: aggregate?._sum?.amount || 0,
      paymentsCount: aggregate?._count?.id || 0,
    });

    return res.status(200).json({
      data: {
        userId: targetUserId,
        ...eligibility,
      },
      message: 'Discount eligibility fetched successfully',
    });
  } catch (err) {
    return sendError(res, 500, 'Server error', err);
  }
};

const createDiscount = async (req, res) => {
  try {
    const { type, value, minPurchase, startDate, endDate } = req.body;
    if (!type || value === undefined || !startDate || !endDate)
      return sendError(res, 400, 'type, value, startDate and endDate are required.');
    if (!['fixed', 'percentage'].includes(type))
      return sendError(res, 400, "type must be 'fixed' or 'percentage'.");
    if (type === 'percentage' && (parseFloat(value) < 0 || parseFloat(value) > 100))
      return sendError(res, 400, 'Percentage value must be between 0 and 100.');

    const discount = await prisma.discount.create({
      data: {
        type,
        value: parseFloat(value),
        minPurchase: parseFloat(minPurchase || 0),
        startDate: new Date(startDate),
        endDate: new Date(endDate),
      },
    });
    res.status(201).json({ data: discount, message: 'Discount created successfully' });
  } catch (err) {
    sendError(res, 500, 'Server error', err);
  }
};

const updateDiscount = async (req, res) => {
  try {
    const { type, value, minPurchase, startDate, endDate } = req.body;
    const discount = await prisma.discount.update({
      where: { id: req.params.id },
      data: {
        ...(type && { type }),
        ...(value !== undefined && { value: parseFloat(value) }),
        ...(minPurchase !== undefined && { minPurchase: parseFloat(minPurchase) }),
        ...(startDate && { startDate: new Date(startDate) }),
        ...(endDate && { endDate: new Date(endDate) }),
      },
    });
    res.status(200).json({ data: discount, message: 'Discount updated successfully' });
  } catch (err) {
    if (err.code === 'P2025') return sendError(res, 404, 'Discount not found.');
    sendError(res, 500, 'Server error', err);
  }
};

const deleteDiscount = async (req, res) => {
  try {
    await prisma.discount.delete({ where: { id: req.params.id } });
    res.status(200).json({ data: null, message: 'Discount deleted successfully' });
  } catch (err) {
    if (err.code === 'P2025') return sendError(res, 404, 'Discount not found.');
    sendError(res, 500, 'Server error', err);
  }
};

module.exports = {
  getDiscounts,
  getDiscountEligibility,
  createDiscount,
  updateDiscount,
  deleteDiscount,
};
