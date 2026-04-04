require("dotenv").config();
const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/auth");
const planRoutes = require("./routes/plans");
const subscriptionRoutes = require("./routes/subscriptions");
const invoiceRoutes = require("./routes/invoices");
const paymentRoutes = require("./routes/payments");
const dashboardRoutes = require("./routes/dashboard");
const reportsRoutes = require("./routes/reports");
const customersRoutes = require("./routes/customers");
const productRoutes = require("./routes/products");
const taxRoutes = require("./routes/taxes");
const discountRoutes = require("./routes/discounts");
const quotationRoutes = require("./routes/quotations");
const userRoutes = require("./routes/users");

const app = express();

// ── Middleware ────────────────────────────────────────────────
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true,
}));
app.use(express.json());

// ── Routes ────────────────────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api/plans", planRoutes);
app.use("/api/subscriptions", subscriptionRoutes);
app.use("/api/invoices", invoiceRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/reports", reportsRoutes);
app.use("/api/customers", customersRoutes);
app.use("/api/products", productRoutes);
app.use("/api/taxes", taxRoutes);
app.use("/api/discounts", discountRoutes);
app.use("/api/quotation-templates", quotationRoutes);
app.use("/api/users", userRoutes);

// ── Health check ──────────────────────────────────────────────
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "SubTrack API is running" });
});

// ── 404 Handler ───────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ data: null, message: `Route ${req.method} ${req.url} not found` });
});

// ── Error Handler ─────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ data: null, message: "Internal server error" });
});

// ── Start ─────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🚀 SubTrack API running at http://localhost:${PORT}`);
  console.log(`📊 Health: http://localhost:${PORT}/api/health\n`);
});
