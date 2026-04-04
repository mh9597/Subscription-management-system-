const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

// GET /api/invoices
const getInvoices = async (req, res) => {
  try {
    const invoices = await prisma.invoice.findMany({
      include: {
        subscription: {
          include: {
            user: { select: { id: true, name: true, email: true } },
            plan: { select: { id: true, name: true, price: true } },
          },
        },
        lines: { include: { product: true } },
        payments: true,
      },
      orderBy: { createdAt: "desc" },
    });
    return res.status(200).json({ data: invoices, message: "Invoices fetched" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ data: null, message: "Server error" });
  }
};

// GET /api/invoices/:id
const getInvoiceById = async (req, res) => {
  try {
    const { id } = req.params;
    const invoice = await prisma.invoice.findUnique({
      where: { id },
      include: {
        subscription: {
          include: {
            user: { select: { id: true, name: true, email: true } },
            plan: true,
          },
        },
        lines: { include: { product: true } },
        payments: true,
      },
    });

    if (!invoice) {
      return res.status(404).json({ data: null, message: "Invoice not found" });
    }

    return res.status(200).json({ data: invoice, message: "Invoice fetched" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ data: null, message: "Server error" });
  }
};

module.exports = { getInvoices, getInvoiceById };
