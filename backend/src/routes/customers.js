const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

// GET /api/customers — list all users with subscription stats
router.get("/", protect, async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        subscriptions: {
          select: {
            id: true,
            status: true,
            plan: { select: { name: true, price: true } },
            invoices: {
              select: { totalAmount: true, status: true, payments: { select: { amount: true } } },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const result = users.map((u) => {
      const totalPaid = u.subscriptions
        .flatMap((s) => s.invoices)
        .flatMap((inv) => inv.payments)
        .reduce((sum, p) => sum + p.amount, 0);
      const activeSubs = u.subscriptions.filter((s) => s.status === "active").length;
      return {
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        createdAt: u.createdAt,
        totalSubscriptions: u.subscriptions.length,
        activeSubscriptions: activeSubs,
        totalPaid,
      };
    });

    return res.json({ data: result, message: "Customers fetched" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ data: null, message: "Server error" });
  }
});

module.exports = router;
