const { PrismaClient } = require("@prisma/client");
const { generateInvoice } = require("../services/invoiceService");

const prisma = new PrismaClient();

// GET /api/subscriptions
const getSubscriptions = async (req, res) => {
  try {
    const subscriptions = await prisma.subscription.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
        plan: true,
        lines: { include: { product: true } },
        invoices: true,
      },
      orderBy: { createdAt: "desc" },
    });
    return res.status(200).json({ data: subscriptions, message: "Subscriptions fetched" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ data: null, message: "Server error" });
  }
};

// POST /api/subscriptions
const createSubscription = async (req, res) => {
  try {
    const { userId, planId, startDate, endDate, paymentTerms, status, lines } = req.body;

    if (!userId || !planId || !startDate || !endDate) {
      return res.status(400).json({ data: null, message: "userId, planId, startDate, endDate are required" });
    }

    // Auto-generate SUB-XXX number
    const subNumber = `SUB-${Math.floor(100000 + Math.random() * 900000)}`;

    // Try to get tax to calculate line taxes
    const tax = await prisma.tax.findFirst({ where: { isActive: true } });
    const taxRate = tax ? tax.percentage / 100 : 0;

    // Format lines to include calculated taxes and totals
    const formattedLines = (lines || []).map(l => {
      const baseTotal = l.quantity * l.unitPrice;
      const taxAmount = baseTotal * taxRate;
      return {
        productId: l.productId,
        quantity: Number(l.quantity),
        unitPrice: Number(l.unitPrice),
        taxAmount: Number(taxAmount.toFixed(2)),
        totalAmount: Number((baseTotal + taxAmount).toFixed(2))
      };
    });

    const subscription = await prisma.subscription.create({
      data: {
        subNumber,
        userId,
        planId,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        paymentTerms: paymentTerms || "Immediate",
        status: status || "Draft",
        lines: {
          create: formattedLines
        }
      },
      include: { 
        plan: true, 
        user: { select: { id: true, name: true, email: true } },
        lines: true
      },
    });

    // Auto-generate invoice — never block subscription if invoice fails
    let invoice = null;
    try {
      invoice = await generateInvoice(prisma, subscription.id);
    } catch (invoiceError) {
      console.error("Invoice generation failed:", invoiceError.message);
    }

    return res.status(201).json({
      data: { subscription, invoice },
      message: "Subscription created successfully",
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ data: null, message: "Server error" });
  }
};

// PUT /api/subscriptions/:id
const updateSubscription = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, endDate, paymentTerms } = req.body;

    // Ensure status follows flow: Draft -> Quotation -> Confirmed -> Active -> Closed
    const validStatuses = ["Draft", "Quotation", "Confirmed", "Active", "Closed", "inactive", "cancelled"];
    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({ data: null, message: "Invalid status" });
    }

    const subscription = await prisma.subscription.update({
      where: { id },
      data: {
        ...(status && { status }),
        ...(endDate && { endDate: new Date(endDate) }),
        ...(paymentTerms && { paymentTerms }),
      },
      include: { 
        plan: true, 
        user: { select: { id: true, name: true, email: true } },
        lines: { include: { product: true } }
      },
    });

    return res.status(200).json({ data: subscription, message: "Subscription updated" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ data: null, message: "Server error" });
  }
};

// DELETE /api/subscriptions/:id
const deleteSubscription = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.subscription.delete({ where: { id } });
    return res.status(200).json({ data: null, message: "Subscription deleted" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ data: null, message: "Server error" });
  }
};

module.exports = { getSubscriptions, createSubscription, updateSubscription, deleteSubscription };
