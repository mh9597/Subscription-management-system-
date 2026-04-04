const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

// GET /api/products
const getProducts = async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      include: { variants: true },
      orderBy: { createdAt: "desc" },
    });
    return res.json({ data: products, message: "Products fetched" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ data: null, message: "Server error" });
  }
};

// GET /api/products/:id
const getProduct = async (req, res) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id },
      include: { variants: true },
    });
    if (!product) return res.status(404).json({ data: null, message: "Product not found" });
    return res.json({ data: product, message: "Product fetched" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ data: null, message: "Server error" });
  }
};

// POST /api/products
const createProduct = async (req, res) => {
  try {
    const { name, type, salesPrice, costPrice, description, variants } = req.body;
    if (!name || salesPrice === undefined) {
      return res.status(400).json({ data: null, message: "name and salesPrice are required" });
    }
    const product = await prisma.product.create({
      data: {
        name,
        type: type || "Service",
        salesPrice: parseFloat(salesPrice),
        costPrice: parseFloat(costPrice || 0),
        description: description || "",
        variants: variants?.length
          ? {
              create: variants.map((v) => ({
                attribute: v.attribute,
                value: v.value,
                extraPrice: parseFloat(v.extraPrice || 0),
              })),
            }
          : undefined,
      },
      include: { variants: true },
    });
    return res.status(201).json({ data: product, message: "Product created" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ data: null, message: "Server error" });
  }
};

// PUT /api/products/:id
const updateProduct = async (req, res) => {
  try {
    const { name, type, salesPrice, costPrice, description } = req.body;
    const product = await prisma.product.update({
      where: { id: req.params.id },
      data: {
        ...(name && { name }),
        ...(type && { type }),
        ...(salesPrice !== undefined && { salesPrice: parseFloat(salesPrice) }),
        ...(costPrice !== undefined && { costPrice: parseFloat(costPrice) }),
        ...(description !== undefined && { description }),
      },
      include: { variants: true },
    });
    return res.json({ data: product, message: "Product updated" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ data: null, message: "Server error" });
  }
};

// DELETE /api/products/:id
const deleteProduct = async (req, res) => {
  try {
    await prisma.product.delete({ where: { id: req.params.id } });
    return res.json({ data: null, message: "Product deleted" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ data: null, message: "Server error" });
  }
};

// POST /api/products/:id/variants
const addVariant = async (req, res) => {
  try {
    const { attribute, value, extraPrice } = req.body;
    if (!attribute || !value) {
      return res.status(400).json({ data: null, message: "attribute and value are required" });
    }
    const variant = await prisma.productVariant.create({
      data: {
        productId: req.params.id,
        attribute,
        value,
        extraPrice: parseFloat(extraPrice || 0),
      },
    });
    return res.status(201).json({ data: variant, message: "Variant added" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ data: null, message: "Server error" });
  }
};

// DELETE /api/products/variants/:variantId
const deleteVariant = async (req, res) => {
  try {
    await prisma.productVariant.delete({ where: { id: req.params.variantId } });
    return res.json({ data: null, message: "Variant deleted" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ data: null, message: "Server error" });
  }
};

module.exports = { getProducts, getProduct, createProduct, updateProduct, deleteProduct, addVariant, deleteVariant };
