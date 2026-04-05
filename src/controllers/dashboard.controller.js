const prisma = require('../config/db');
const { sendError } = require('../config/errorHelper');
const { hasGlobalAccess } = require('../utils/roles');
const { convertToINR, INR_PER_USD } = require('../utils/currency');
const { getEligibilityFromHistory } = require('../utils/discount');

const getDiscountEligibilityForUser = async (userId) => {
  if (!userId) return null;
  const aggregate = await prisma.payment.aggregate({
    _sum: { amount: true },
    _count: { id: true },
    where: { invoice: { subscription: { userId } } },
  });

  return getEligibilityFromHistory({
    totalPaid: aggregate?._sum?.amount || 0,
    paymentsCount: aggregate?._count?.id || 0,
  });
};

// GET /api/dashboard - protected
const getStats = async (req, res) => {
  try {
    const globalAccess = hasGlobalAccess(req.user?.role);
    const scopedPaymentWhere = globalAccess
      ? {}
      : { invoice: { subscription: { userId: req.user.userId } } };
    const scopedSubWhere = globalAccess ? {} : { userId: req.user.userId };
    const scopedInvoiceWhere = globalAccess ? {} : { subscription: { userId: req.user.userId } };

    const revenueResult = await prisma.payment.aggregate({
      _sum: { amount: true },
      where: scopedPaymentWhere,
    });
    const totalRevenue = Number(revenueResult?._sum?.amount || 0);

    const activeSubscriptions = await prisma.subscription.count({
      where: { ...scopedSubWhere, status: 'active' },
    });

    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const overdueInvoices = await prisma.invoice.count({
      where: {
        ...scopedInvoiceWhere,
        status: { in: ['draft', 'pending', 'Draft', 'Pending'] },
        createdAt: { lt: sevenDaysAgo },
      },
    });

    const totalInvoices = await prisma.invoice.count({ where: scopedInvoiceWhere });
    const paidInvoices = await prisma.invoice.count({
      where: { ...scopedInvoiceWhere, status: { in: ['paid', 'Paid'] } },
    });

    const recentPayments = await prisma.payment.findMany({
      where: scopedPaymentWhere,
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        invoice: {
          include: {
            subscription: {
              include: {
                user: { select: { name: true, email: true } },
                plan: { select: { name: true } },
              },
            },
          },
        },
      },
    });

    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const recentRevenue = await prisma.payment.findMany({
      where: { ...scopedPaymentWhere, createdAt: { gte: sixMonthsAgo } },
      select: { amount: true, createdAt: true },
      orderBy: { createdAt: 'asc' },
    });

    const discountUserId = globalAccess
      ? req.query.userId || null
      : req.user.userId;
    const discountEligibility = await getDiscountEligibilityForUser(discountUserId);

    const recentRevenueWithInr = recentRevenue.map((entry) => ({
      ...entry,
      amountInINR: convertToINR(entry.amount),
    }));

    res.status(200).json({
      data: {
        totalRevenue,
        totalRevenueInINR: convertToINR(totalRevenue),
        currencyConversion: {
          baseCurrency: 'USD',
          displayCurrency: 'INR',
          usdToInrRate: INR_PER_USD,
        },
        activeSubscriptions,
        overdueInvoices,
        totalInvoices,
        paidInvoices,
        recentPayments,
        recentRevenue: recentRevenueWithInr,
        discountEligibility,
      },
      message: 'Dashboard stats fetched successfully',
    });
  } catch (err) {
    sendError(res, 500, 'Server error', err);
  }
};

// GET /api/dashboard/calendar - protected
const getCalendarData = async (req, res) => {
  try {
    const globalAccess = hasGlobalAccess(req.user?.role);
    const subWhere = globalAccess ? {} : { userId: req.user.userId };
    const invoiceWhere = globalAccess ? {} : { subscription: { userId: req.user.userId } };
    const paymentWhere = globalAccess
      ? {}
      : { invoice: { subscription: { userId: req.user.userId } } };

    const [subscriptions, invoices, payments] = await Promise.all([
      prisma.subscription.findMany({
        where: subWhere,
        select: { id: true, subscriptionNumber: true, startDate: true, endDate: true, status: true },
      }),
      prisma.invoice.findMany({
        where: invoiceWhere,
        select: { id: true, createdAt: true, updatedAt: true, totalAmount: true, status: true },
      }),
      prisma.payment.findMany({
        where: paymentWhere,
        select: { id: true, paymentDate: true, amount: true, method: true },
      }),
    ]);

    const events = [];

    subscriptions.forEach((sub) => {
      events.push({
        id: `subscription-start-${sub.id}`,
        type: 'subscription_start',
        date: sub.startDate,
        title: `Subscription ${sub.subscriptionNumber} starts`,
        metadata: { subscriptionId: sub.id, status: sub.status },
      });
      events.push({
        id: `subscription-end-${sub.id}`,
        type: 'subscription_end',
        date: sub.endDate,
        title: `Subscription ${sub.subscriptionNumber} ends`,
        metadata: { subscriptionId: sub.id, status: sub.status },
      });
    });

    invoices.forEach((invoice) => {
      events.push({
        id: `invoice-created-${invoice.id}`,
        type: 'invoice_created',
        date: invoice.createdAt,
        title: `Invoice ${invoice.id.slice(0, 8)} created`,
        metadata: { invoiceId: invoice.id, status: invoice.status, totalAmount: invoice.totalAmount },
      });
    });

    payments.forEach((payment) => {
      events.push({
        id: `payment-${payment.id}`,
        type: 'payment',
        date: payment.paymentDate,
        title: `Payment received (${payment.method})`,
        metadata: { paymentId: payment.id, amount: payment.amount },
      });
    });

    events.sort((a, b) => new Date(a.date) - new Date(b.date));

    res.status(200).json({
      data: { events, counts: { subscriptions: subscriptions.length, invoices: invoices.length, payments: payments.length } },
      message: 'Calendar data fetched successfully',
    });
  } catch (err) {
    sendError(res, 500, 'Server error', err);
  }
};

// GET /api/dashboard/users - protected (admin/internal_user at route level)
const getUsersList = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, name: true, email: true, role: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
    });
    res.status(200).json({ data: users, message: 'Users fetched successfully' });
  } catch (err) {
    sendError(res, 500, 'Server error', err);
  }
};

module.exports = { getStats, getCalendarData, getUsersList };
