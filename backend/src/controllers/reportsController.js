const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

// GET /api/reports/revenue-summary
const getRevenueSummary = async (req, res) => {
  try {
    const { from, to } = req.query;
    const where = {};
    if (from || to) {
      where.createdAt = {};
      if (from) where.createdAt.gte = new Date(from);
      if (to) where.createdAt.lte = new Date(to);
    }

    const payments = await prisma.payment.findMany({
      where,
      include: {
        invoice: {
          include: {
            subscription: {
              include: {
                user: { select: { id: true, name: true, email: true } },
                plan: { select: { id: true, name: true, billingPeriod: true } },
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0);
    const byMethod = payments.reduce((acc, p) => {
      acc[p.method] = (acc[p.method] || 0) + p.amount;
      return acc;
    }, {});

    return res.json({
      data: { payments, totalRevenue, byMethod },
      message: "Revenue summary",
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ data: null, message: "Server error" });
  }
};

// GET /api/reports/subscription-stats
const getSubscriptionStats = async (req, res) => {
  try {
    const [active, inactive, all] = await Promise.all([
      prisma.subscription.count({ where: { status: "active" } }),
      prisma.subscription.count({ where: { status: "inactive" } }),
      prisma.subscription.count(),
    ]);

    const byPlan = await prisma.subscription.groupBy({
      by: ["planId"],
      _count: { id: true },
    });

    const planDetails = await prisma.plan.findMany({
      where: { id: { in: byPlan.map((b) => b.planId) } },
      select: { id: true, name: true },
    });

    const planMap = Object.fromEntries(planDetails.map((p) => [p.id, p.name]));
    const byPlanNamed = byPlan.map((b) => ({
      plan: planMap[b.planId] || "Unknown",
      count: b._count.id,
    }));

    return res.json({
      data: { active, inactive, total: all, byPlan: byPlanNamed },
      message: "Subscription stats",
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ data: null, message: "Server error" });
  }
};

// GET /api/reports/top-customers
const getTopCustomers = async (req, res) => {
  try {
    const payments = await prisma.payment.findMany({
      include: {
        invoice: {
          include: {
            subscription: {
              include: { user: { select: { id: true, name: true, email: true } } },
            },
          },
        },
      },
    });

    const customerMap = {};
    for (const p of payments) {
      const user = p.invoice?.subscription?.user;
      if (!user) continue;
      if (!customerMap[user.id]) {
        customerMap[user.id] = { id: user.id, name: user.name, email: user.email, total: 0, count: 0 };
      }
      customerMap[user.id].total += p.amount;
      customerMap[user.id].count += 1;
    }

    const top = Object.values(customerMap)
      .sort((a, b) => b.total - a.total)
      .slice(0, 10);

    return res.json({ data: top, message: "Top customers" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ data: null, message: "Server error" });
  }
};

// GET /api/reports/monthly-revenue
const getMonthlyRevenue = async (req, res) => {
  try {
    const months = 6;
    const result = [];

    for (let i = months - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(1);
      d.setMonth(d.getMonth() - i);
      const start = new Date(d.getFullYear(), d.getMonth(), 1);
      const end = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59);

      const agg = await prisma.payment.aggregate({
        where: { createdAt: { gte: start, lte: end } },
        _sum: { amount: true },
        _count: { id: true },
      });

      result.push({
        month: start.toLocaleString("en-IN", { month: "short", year: "2-digit" }),
        revenue: agg._sum.amount || 0,
        count: agg._count.id || 0,
      });
    }

    return res.json({ data: result, message: "Monthly revenue" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ data: null, message: "Server error" });
  }
};

module.exports = { getRevenueSummary, getSubscriptionStats, getTopCustomers, getMonthlyRevenue };
