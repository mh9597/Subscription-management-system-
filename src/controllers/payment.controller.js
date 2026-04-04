const prisma = require('../config/prisma');

const createPayment = async (req, res) => {
  try {
    const { invoiceId, amount, method } = req.body;
    if (!invoiceId || !amount || !method)
      return res.status(400).json({ message: 'invoiceId, amount and method are required.' });

    const invoice = await prisma.invoice.findUnique({ where: { id: invoiceId } });
    if (!invoice) return res.status(404).json({ message: 'Invoice not found.' });

    const payment = await prisma.payment.create({
      data: {
        invoiceId,
        amount: parseFloat(amount),
        method,
        status: 'SUCCESS',
        paidAt: new Date(),
      },
    });

    // Update invoice status to PAID
    await prisma.invoice.update({
      where: { id: invoiceId },
      data: { status: 'PAID' },
    });

    res.status(201).json({ data: payment, message: 'Payment recorded successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to record payment', error: err.message });
  }
};

module.exports = { createPayment };
