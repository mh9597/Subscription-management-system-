const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

// GET /api/payments
const getPayments = async (req, res) => {
  try {
    const payments = await prisma.payment.findMany({
      include: {
        invoice: {
          include: {
            subscription: {
              include: {
                user: { select: { id: true, name: true, email: true } },
                plan: { select: { id: true, name: true } },
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    return res.status(200).json({ data: payments, message: "Payments fetched" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ data: null, message: "Server error" });
  }
};

// POST /api/payments
const createPayment = async (req, res) => {
  try {
    const { invoiceId, amount, method } = req.body;

    // 1. Validate required fields
    if (!invoiceId || !amount || !method) {
      return res.status(400).json({
        data: null,
        message: "invoiceId, amount, method are required",
      });
    }

    // 2. Check invoice exists
    const invoice = await prisma.invoice.findUnique({ where: { id: invoiceId } });
    if (!invoice) {
      return res.status(404).json({ data: null, message: "Invoice not found" });
    }

    // 3. Check not already paid
    if (invoice.status === "Paid") {
      return res.status(400).json({ data: null, message: "Invoice already paid" });
    }

    // 4. Prisma transaction: create payment + update invoice status
    const [payment, updatedInvoice] = await prisma.$transaction([
      prisma.payment.create({
        data: {
          invoiceId,
          amount: parseFloat(amount),
          method,
        },
      }),
      prisma.invoice.update({
        where: { id: invoiceId },
        data: { status: "Paid" },
      }),
    ]);

    return res.status(201).json({
      data: { payment, invoice: updatedInvoice },
      message: "Payment recorded successfully",
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ data: null, message: "Server error" });
  }
};

module.exports = { getPayments, createPayment };
