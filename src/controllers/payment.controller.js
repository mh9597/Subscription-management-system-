const prisma = require('../config/db');
const { sendError } = require('../config/errorHelper');

// GET /api/payments — protected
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
      orderBy: { createdAt: 'desc' },
    });
    res.status(200).json({ data: payments, message: 'Payments fetched successfully' });
  } catch (err) {
    sendError(res, 500, 'Server error', err);
  }
};

// POST /api/payments — protected
const createPayment = async (req, res) => {
  try {
    const { invoiceId, amount, method } = req.body;
    if (!invoiceId || amount == null || !method)
      return sendError(res, 400, 'invoiceId, amount and method are required.');

    const invoice = await prisma.invoice.findUnique({ where: { id: invoiceId } });
    if (!invoice) return sendError(res, 404, 'Invoice not found.');

    // Guard: don't allow double payment
    if (invoice.status === 'Paid')
      return sendError(res, 400, 'Invoice is already paid.');

    // Atomic transaction: create payment + mark invoice Paid
    const [payment, updatedInvoice] = await prisma.$transaction([
      prisma.payment.create({
        data: { invoiceId, amount: parseFloat(amount), method },
      }),
      prisma.invoice.update({
        where: { id: invoiceId },
        data: { status: 'Paid' },
      }),
    ]);

    res.status(201).json({
      data: { payment, invoice: updatedInvoice },
      message: 'Payment recorded successfully',
    });
  } catch (err) {
    sendError(res, 500, 'Server error', err);
  }
};

module.exports = { getPayments, createPayment };
