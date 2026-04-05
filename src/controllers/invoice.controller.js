const prisma = require('../config/db');
const { sendError } = require('../config/errorHelper');
const { hasGlobalAccess } = require('../utils/roles');

const getInvoiceScope = (req, id) => {
  if (hasGlobalAccess(req.user?.role)) return { id };
  return { id, subscription: { userId: req.user.userId } };
};

// GET /api/invoices - protected
const getInvoices = async (req, res) => {
  try {
    const where = hasGlobalAccess(req.user?.role)
      ? {}
      : { subscription: { userId: req.user.userId } };
    const invoices = await prisma.invoice.findMany({
      where,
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

// GET /api/invoices/:id - protected
const getInvoiceById = async (req, res) => {
  try {
    const { id } = req.params;
    const invoice = await prisma.invoice.findFirst({
      where: getInvoiceScope(req, id),
      include: {
        subscription: {
          include: {
            user: { select: { id: true, name: true, email: true } },
            plan: true,
          },
        },
        payments: true,
      },
    });
    if (!invoice) return sendError(res, 404, 'Invoice not found.');
    res.status(200).json({ data: invoice, message: 'Invoice fetched successfully' });
  } catch (err) {
    sendError(res, 500, 'Server error', err);
  }
};

const toCsvLine = (values) =>
  values
    .map((value) => `"${String(value ?? '').replace(/"/g, '""')}"`)
    .join(',');

const buildDownloadPayload = (invoice, format) => {
  const paidTotal = invoice.payments.reduce((sum, p) => sum + Number(p.amount || 0), 0);
  const remaining = Math.max(0, Number(invoice.totalAmount || 0) - paidTotal);
  const common = {
    invoiceId: invoice.id,
    subscriptionId: invoice.subscriptionId,
    amount: Number(invoice.totalAmount || 0).toFixed(2),
    status: invoice.status,
    paidTotal: paidTotal.toFixed(2),
    remaining: remaining.toFixed(2),
    createdAt: invoice.createdAt.toISOString(),
  };

  if (format === 'csv') {
    const rows = [toCsvLine(Object.keys(common)), toCsvLine(Object.values(common))];
    return { extension: 'csv', contentType: 'text/csv; charset=utf-8', body: rows.join('\n') };
  }

  const lines = [
    format === 'pdf' ? 'SUBSCRIPTION INVOICE (PDF-LIKE TEXT MVP)' : 'SUBSCRIPTION INVOICE',
    '==========================================',
    `Invoice ID: ${common.invoiceId}`,
    `Subscription ID: ${common.subscriptionId}`,
    `Status: ${common.status}`,
    `Total Amount: ${common.amount}`,
    `Paid Total: ${common.paidTotal}`,
    `Remaining: ${common.remaining}`,
    `Created At: ${common.createdAt}`,
    '',
    'Payments',
    '------------------------------------------',
  ];

  if (!invoice.payments.length) {
    lines.push('No payments recorded.');
  } else {
    invoice.payments.forEach((payment, index) => {
      lines.push(
        `${index + 1}. ${payment.id} | ${Number(payment.amount || 0).toFixed(2)} | ${payment.method} | ${payment.paymentDate.toISOString()}`
      );
    });
  }

  return {
    extension: format === 'pdf' ? 'pdf' : 'txt',
    contentType: 'text/plain; charset=utf-8',
    body: lines.join('\n'),
  };
};

// GET /api/invoices/:id/download - protected
const downloadInvoice = async (req, res) => {
  try {
    const { id } = req.params;
    const format = String(req.query.format || 'txt').toLowerCase();
    if (!['txt', 'csv', 'pdf'].includes(format)) {
      return sendError(res, 400, "format must be one of: 'txt', 'csv', 'pdf'.");
    }

    const invoice = await prisma.invoice.findFirst({
      where: getInvoiceScope(req, id),
      include: { payments: true },
    });
    if (!invoice) return sendError(res, 404, 'Invoice not found.');

    const payload = buildDownloadPayload(invoice, format);
    const filename = `invoice-${invoice.id}.${payload.extension}`;

    res.setHeader('Content-Type', payload.contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    return res.status(200).send(payload.body);
  } catch (err) {
    return sendError(res, 500, 'Server error', err);
  }
};

module.exports = { getInvoices, getInvoiceById, downloadInvoice };
