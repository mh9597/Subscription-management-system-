const prisma = require('../config/prisma');

const getInvoices = async (req, res) => {
  try {
    const invoices = await prisma.invoice.findMany({
      where: { subscription: { userId: req.user.userId } },
      include: { subscription: { include: { plan: true } }, payments: true },
    });
    res.status(200).json({ data: invoices, message: 'OK' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch invoices', error: err.message });
  }
};

const getInvoiceById = async (req, res) => {
  try {
    const invoice = await prisma.invoice.findUnique({
      where: { id: req.params.id },
      include: { payments: true, subscription: { include: { plan: true } } },
    });
    if (!invoice) return res.status(404).json({ message: 'Invoice not found.' });
    res.status(200).json({ data: invoice, message: 'OK' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch invoice', error: err.message });
  }
};

module.exports = { getInvoices, getInvoiceById };
