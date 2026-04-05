const prisma = require('../config/db');
const { sendError } = require('../config/errorHelper');

// GET /api/products — public
const getProducts = async (req, res) => {
  try {
    const products = await prisma.product.findMany({ orderBy: { createdAt: 'desc' } });
    res.status(200).json({ data: products, message: 'Products fetched successfully' });
  } catch (err) {
    sendError(res, 500, 'Server error', err);
  }
};

// POST /api/products — protected
const createProduct = async (req, res) => {
  try {
    const { name, type, salesPrice, costPrice } = req.body;
    if (!name || !type || salesPrice == null || costPrice == null)
      return sendError(res, 400, 'name, type, salesPrice and costPrice are required.');

    const product = await prisma.product.create({
      data: { name, type, salesPrice: parseFloat(salesPrice), costPrice: parseFloat(costPrice) },
    });
    res.status(201).json({ data: product, message: 'Product created successfully' });
  } catch (err) {
    sendError(res, 500, 'Server error', err);
  }
};

// PUT /api/products/:id — protected
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, type, salesPrice, costPrice } = req.body;

    const product = await prisma.product.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(type && { type }),
        ...(salesPrice != null && { salesPrice: parseFloat(salesPrice) }),
        ...(costPrice != null && { costPrice: parseFloat(costPrice) }),
      },
    });
    res.status(200).json({ data: product, message: 'Product updated successfully' });
  } catch (err) {
    if (err.code === 'P2025') return sendError(res, 404, 'Product not found');
    sendError(res, 500, 'Server error', err);
  }
};

// DELETE /api/products/:id — protected
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.product.delete({ where: { id } });
    res.status(200).json({ data: null, message: 'Product deleted successfully' });
  } catch (err) {
    if (err.code === 'P2025') return sendError(res, 404, 'Product not found');
    sendError(res, 500, 'Server error', err);
  }
};

// GET /api/products/:id — public
const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await prisma.product.findUnique({ where: { id } });
    if (!product) return sendError(res, 404, 'Product not found.');
    res.status(200).json({ data: product, message: 'Product fetched successfully' });
  } catch (err) {
    sendError(res, 500, 'Server error', err);
  }
};

module.exports = { getProducts, getProductById, createProduct, updateProduct, deleteProduct };
