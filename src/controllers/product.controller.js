const prisma = require('../config/prisma');

const getProducts = async (req, res) => {
  try {
    const products = await prisma.product.findMany({ include: { plans: true } });
    res.status(200).json({ data: products, message: 'OK' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch products', error: err.message });
  }
};

const createProduct = async (req, res) => {
  try {
    const { name, description, category } = req.body;
    if (!name || !category)
      return res.status(400).json({ message: 'Name and category are required.' });

    const product = await prisma.product.create({ data: { name, description, category } });
    res.status(201).json({ data: product, message: 'OK' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create product', error: err.message });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await prisma.product.update({ where: { id }, data: req.body });
    res.status(200).json({ data: product, message: 'OK' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update product', error: err.message });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.product.delete({ where: { id } });
    res.status(200).json({ data: null, message: 'Product deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete product', error: err.message });
  }
};

module.exports = { getProducts, createProduct, updateProduct, deleteProduct };
