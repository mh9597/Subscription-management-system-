const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // ── Users ─────────────────────────────────────────────────────
  const hashedPassword = await bcrypt.hash("test123", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@subtrack.com" },
    update: {},
    create: { name: "Admin User", email: "admin@subtrack.com", password: hashedPassword, role: "admin" },
  });

  const raj = await prisma.user.upsert({
    where: { email: "raj@test.com" },
    update: {},
    create: { name: "Raj Patel", email: "raj@test.com", password: hashedPassword },
  });

  const krish = await prisma.user.upsert({
    where: { email: "krish@test.com" },
    update: {},
    create: { name: "Krish Shah", email: "krish@test.com", password: hashedPassword },
  });

  console.log("✅ Users seeded");

  // ── Plans ─────────────────────────────────────────────────────
  const basicPlan = await prisma.plan.upsert({
    where: { id: "plan-basic" },
    update: {},
    create: {
      id: "plan-basic",
      name: "Basic",
      price: 499,
      billingPeriod: "Monthly",
      startDate: new Date("2025-01-01"),
      endDate: new Date("2026-12-31"),
      features: "5 users, 10GB storage, Email support",
    },
  });

  const proPlan = await prisma.plan.upsert({
    where: { id: "plan-pro" },
    update: {},
    create: {
      id: "plan-pro",
      name: "Pro",
      price: 1999,
      billingPeriod: "Monthly",
      startDate: new Date("2025-01-01"),
      endDate: new Date("2026-12-31"),
      features: "25 users, 100GB storage, Priority support, Analytics",
    },
  });

  const enterprisePlan = await prisma.plan.upsert({
    where: { id: "plan-enterprise" },
    update: {},
    create: {
      id: "plan-enterprise",
      name: "Enterprise",
      price: 4999,
      billingPeriod: "Monthly",
      startDate: new Date("2025-01-01"),
      endDate: new Date("2026-12-31"),
      features: "Unlimited users, 1TB storage, 24/7 support, Custom integrations",
    },
  });

  console.log("✅ Plans seeded");

  // ── Tax ───────────────────────────────────────────────────────
  const tax = await prisma.tax.upsert({
    where: { id: "tax-gst" },
    update: {},
    create: {
      id: "tax-gst",
      name: "GST",
      percentage: 18,
      isActive: true,
    },
  });

  console.log("✅ Tax seeded (GST 18%)");

  // ── Discount ──────────────────────────────────────────────────
  const discount = await prisma.discount.upsert({
    where: { id: "discount-launch" },
    update: {},
    create: {
      id: "discount-launch",
      name: "Launch Offer",
      type: "percentage",
      value: 10,
      minPurchase: 499,
      startDate: new Date("2025-01-01"),
      endDate: new Date("2027-12-31"),
    },
  });

  console.log("✅ Discount seeded (10% Launch Offer)");

  // ── Subscriptions ─────────────────────────────────────────────
  const sub1 = await prisma.subscription.upsert({
    where: { id: "sub-raj-pro" },
    update: {},
    create: {
      id: "sub-raj-pro",
      userId: raj.id,
      planId: proPlan.id,
      startDate: new Date("2025-01-01"),
      endDate: new Date("2025-12-31"),
      status: "active",
    },
  });

  const sub2 = await prisma.subscription.upsert({
    where: { id: "sub-krish-basic" },
    update: {},
    create: {
      id: "sub-krish-basic",
      userId: krish.id,
      planId: basicPlan.id,
      startDate: new Date("2025-02-01"),
      endDate: new Date("2025-07-31"),
      status: "active",
    },
  });

  console.log("✅ Subscriptions seeded");

  // ── Invoices ──────────────────────────────────────────────────
  // sub1: Pro 1999 - 10% discount = 1799.1 + 18% GST = 2122.34
  const inv1 = await prisma.invoice.upsert({
    where: { id: "inv-raj-pro" },
    update: {},
    create: {
      id: "inv-raj-pro",
      subscriptionId: sub1.id,
      totalAmount: 2122.34,
      status: "Paid",
    },
  });

  // sub2: Basic 499 - 10% discount = 449.1 + 18% GST = 529.94
  const inv2 = await prisma.invoice.upsert({
    where: { id: "inv-krish-basic" },
    update: {},
    create: {
      id: "inv-krish-basic",
      subscriptionId: sub2.id,
      totalAmount: 529.94,
      status: "Draft",
      // Make it "old" to appear overdue
      createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
    },
  });

  console.log("✅ Invoices seeded");

  // ── Payments ──────────────────────────────────────────────────
  await prisma.payment.upsert({
    where: { id: "pay-raj-1" },
    update: {},
    create: {
      id: "pay-raj-1",
      invoiceId: inv1.id,
      amount: 2122.34,
      method: "UPI",
    },
  });

  console.log("✅ Payments seeded");

  console.log("\n🎉 Database seeded successfully!");
  console.log("\n📋 Test Accounts:");
  console.log("  admin@subtrack.com / test123  (admin)");
  console.log("  raj@test.com / test123");
  console.log("  krish@test.com / test123\n");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
