const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

// GET /api/dashboard
const getStats = async (req, res) => {
  try {
    // 1. Total Revenue — sum of all Payment.amount
    const revenueResult = await prisma.payment.aggregate({
      _sum: { amount: true },
    });
    const totalRevenue = revenueResult._sum.amount || 0;

    // 2. Active Subscriptions count
    const activeSubscriptions = await prisma.subscription.count({
      where: { status: "active" },
    });

    // 3. Overdue Invoices — Draft invoices older than 7 days
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const overdueInvoices = await prisma.invoice.count({
      where: {
        status: "Draft",
        createdAt: { lt: sevenDaysAgo },
      },
    });

    // 4. Total Invoices
    const totalInvoices = await prisma.invoice.count();

    // 5. Paid Invoices
    const paidInvoices = await prisma.invoice.count({ where: { status: "Paid" } });

    // 6. Recent payments (last 5)
    const recentPayments = await prisma.payment.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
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

    // 7. Monthly revenue for chart (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const recentRevenue = await prisma.payment.findMany({
      where: { createdAt: { gte: sixMonthsAgo } },
      select: { amount: true, createdAt: true },
      orderBy: { createdAt: "asc" },
    });

    return res.status(200).json({
      data: {
        totalRevenue,
        activeSubscriptions,
        overdueInvoices,
        totalInvoices,
        paidInvoices,
        recentPayments,
        recentRevenue,
      },
      message: "Dashboard stats",
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ data: null, message: "Server error" });
  }
};

// GET /api/dashboard/users
const getUsersList = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, name: true, email: true, role: true, createdAt: true },
      orderBy: { createdAt: "desc" },
    });
    return res.status(200).json({ data: users, message: "Users fetched" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ data: null, message: "Server error" });
  }
};

module.exports = { getStats, getUsersList };
