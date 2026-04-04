const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

// GET /api/users
const getUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });
    return res.status(200).json({ data: users, message: "Users fetched successfully" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ data: null, message: "Failed to fetch users" });
  }
};

// POST /api/users
const createUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ data: null, message: "Name, email, password, and role are required" });
    }

    // Role validation
    const validRoles = ["admin", "internal", "user"];
    if (!validRoles.includes(role)) {
      return res.status(400).json({ data: null, message: "Invalid role specified" });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(400).json({ data: null, message: "Email already in use" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role,
      },
      select: { id: true, name: true, email: true, role: true }
    });

    return res.status(201).json({ data: user, message: "User created successfully" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ data: null, message: "Failed to create user" });
  }
};

// PUT /api/users/:id
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, role, password } = req.body;

    const dataToUpdate = {};
    if (name) dataToUpdate.name = name;
    if (email) dataToUpdate.email = email;
    if (role) {
      const validRoles = ["admin", "internal", "user"];
      if (!validRoles.includes(role)) return res.status(400).json({ data: null, message: "Invalid role specified" });
      dataToUpdate.role = role;
    }
    if (password) {
      dataToUpdate.password = await bcrypt.hash(password, 10);
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: dataToUpdate,
      select: { id: true, name: true, email: true, role: true }
    });

    return res.status(200).json({ data: updatedUser, message: "User updated successfully" });
  } catch (error) {
    if (error.code === 'P2025') return res.status(404).json({ data: null, message: "User not found" });
    console.error(error);
    return res.status(500).json({ data: null, message: "Failed to update user" });
  }
};

// DELETE /api/users/:id
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Prevent deleting oneself
    if (id === req.user.id) {
      return res.status(400).json({ data: null, message: "You cannot delete your own account" });
    }

    await prisma.user.delete({ where: { id } });
    return res.status(200).json({ data: null, message: "User deleted successfully" });
  } catch (error) {
    if (error.code === 'P2025') return res.status(404).json({ data: null, message: "User not found" });
    console.error(error);
    return res.status(500).json({ data: null, message: "Failed to delete user" });
  }
};

module.exports = {
  getUsers,
  createUser,
  updateUser,
  deleteUser,
};
