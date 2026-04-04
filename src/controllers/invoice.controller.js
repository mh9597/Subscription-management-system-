const prisma = require('../config/db');
const { sendError } = require('../config/errorHelper');

// GET /api/invoices — protected
const getInvoices = async (req, res) => {
  try {
    const invoices = await prisma.invoice.findMany({
      include: {
        subscription: {
          include: {
            user: { select: { id: true, name: true, email: true } },
            plan: true,
          },
        },
        payments: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    res.status(200).json({ data: invoices, message: 'Invoices fetched successfully' });
  } catch (err) {
    sendError(res, 500, 'Server error', err);
  }
};

module.exports = { getInvoices };
