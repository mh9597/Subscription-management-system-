const prisma = require('../config/db');
const { sendError } = require('../config/errorHelper');

// POST /api/payments — protected
const createPayment = async (req, res) => {
  try {
    const { invoiceId, amount, method } = req.body;
    if (!invoiceId || amount == null || !method)
      return sendError(res, 400, 'invoiceId, amount and method are required.');

    const invoice = await prisma.invoice.findUnique({ where: { id: invoiceId } });
    if (!invoice) return sendError(res, 404, 'Invoice not found.');

    const payment = await prisma.payment.create({
      data: { invoiceId, amount: parseFloat(amount), method },
    });

    // Update invoice status to Paid
    await prisma.invoice.update({
      where: { id: invoiceId },
      data: { status: 'Paid' },
    });

    res.status(201).json({ data: payment, message: 'Payment recorded successfully' });
  } catch (err) {
    sendError(res, 500, 'Server error', err);
  }
};

module.exports = { createPayment };
