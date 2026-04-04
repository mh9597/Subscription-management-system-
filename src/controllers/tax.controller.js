const prisma = require('../config/db');
const { sendError } = require('../config/errorHelper');

// GET /api/taxes — public
const getTaxes = async (req, res) => {
  try {
    const taxes = await prisma.tax.findMany({ orderBy: { createdAt: 'desc' } });
    res.status(200).json({ data: taxes, message: 'Taxes fetched successfully' });
  } catch (err) {
    sendError(res, 500, 'Server error', err);
  }
};

// POST /api/taxes — protected
const createTax = async (req, res) => {
  try {
    const { name, percentage } = req.body;
    if (!name || percentage === undefined)
      return sendError(res, 400, 'name and percentage are required.');

    const tax = await prisma.tax.create({
      data: { name, percentage: parseFloat(percentage) },
    });
    res.status(201).json({ data: tax, message: 'Tax created successfully' });
  } catch (err) {
    sendError(res, 500, 'Server error', err);
  }
};

// PUT /api/taxes/:id — protected
const updateTax = async (req, res) => {
  try {
    const { name, percentage } = req.body;
    const tax = await prisma.tax.update({
      where: { id: req.params.id },
      data: {
        ...(name && { name }),
        ...(percentage !== undefined && { percentage: parseFloat(percentage) }),
      },
    });
    res.status(200).json({ data: tax, message: 'Tax updated successfully' });
  } catch (err) {
    if (err.code === 'P2025') return sendError(res, 404, 'Tax not found.');
    sendError(res, 500, 'Server error', err);
  }
};

// DELETE /api/taxes/:id — protected
const deleteTax = async (req, res) => {
  try {
    await prisma.tax.delete({ where: { id: req.params.id } });
    res.status(200).json({ data: null, message: 'Tax deleted successfully' });
  } catch (err) {
    if (err.code === 'P2025') return sendError(res, 404, 'Tax not found.');
    sendError(res, 500, 'Server error', err);
  }
};

module.exports = { getTaxes, createTax, updateTax, deleteTax };
