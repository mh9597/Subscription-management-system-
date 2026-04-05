const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

const SERVICE_PLANS = [
  { name: "Netflix OTT", price: 149.0, billingPeriod: "yearly" },
  { name: "Prime Video OTT", price: 14.99, billingPeriod: "monthly" },
  { name: "Disney+ OTT", price: 12.99, billingPeriod: "monthly" },
  { name: "Spotify OTT", price: 16.99, billingPeriod: "monthly" },
  { name: "Xbox GamePass", price: 19.99, billingPeriod: "monthly" },
  { name: "PlayStation GamePass", price: 17.99, billingPeriod: "monthly" },
  { name: "ChatGPT AI Premium", price: 20.0, billingPeriod: "monthly" },
  { name: "Claude AI Premium", price: 22.0, billingPeriod: "monthly" },
  { name: "Gemini AI Premium", price: 21.0, billingPeriod: "monthly" },
];

const METHODS = ["card", "upi", "bank_transfer"];

function rnd(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick(arr) {
  return arr[rnd(0, arr.length - 1)];
}

function pickManyUnique(arr, count) {
  const copy = [...arr];
  const selected = [];
  while (copy.length && selected.length < count) {
    selected.push(copy.splice(rnd(0, copy.length - 1), 1)[0]);
  }
  return selected;
}

async function ensureUser({ name, email, password, role = "customer" }) {
  const hashed = await bcrypt.hash(password, 10);
  return prisma.user.upsert({
    where: { email },
    update: { name, role, password: hashed },
    create: { name, email, role, password: hashed },
  });
}

async function ensurePlan({ name, price, billingPeriod }) {
  const now = new Date();
  const in365 = new Date(now);
  in365.setDate(in365.getDate() + 365);

  const existing = await prisma.plan.findFirst({ where: { name, billingPeriod } });
  if (existing) {
    return prisma.plan.update({ where: { id: existing.id }, data: { price, startDate: now, endDate: in365 } });
  }

  return prisma.plan.create({
    data: { name, price, billingPeriod, startDate: now, endDate: in365 },
  });
}

async function upsertSubscriptionWithBilling({ userId, plan }) {
  const startDate = new Date();
  const endDate = new Date(startDate);
  endDate.setDate(endDate.getDate() + rnd(7, 45));

  const existingSub = await prisma.subscription.findFirst({
    where: { userId, planId: plan.id },
    orderBy: { createdAt: "desc" },
  });

  const subscription = existingSub
    ? await prisma.subscription.update({
        where: { id: existingSub.id },
        data: { startDate, endDate, status: "active" },
      })
    : await prisma.subscription.create({
        data: { userId, planId: plan.id, startDate, endDate, status: "active" },
      });

  const paidInvoice = await prisma.invoice.create({
    data: { subscriptionId: subscription.id, totalAmount: plan.price, status: "paid" },
  });

  await prisma.payment.create({
    data: {
      invoiceId: paidInvoice.id,
      amount: Number(plan.price.toFixed(2)),
      method: pick(METHODS),
      paymentDate: new Date(Date.now() - rnd(1, 15) * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.invoice.create({
    data: { subscriptionId: subscription.id, totalAmount: plan.price, status: "pending" },
  });

  return subscription;
}

async function main() {
  console.log("Seeding 100-customer OTT/GamePass/AI premium dataset...");

  await ensureUser({ name: "Demo Admin", email: "admin@test.com", password: "admin123", role: "admin" });
  await ensureUser({ name: "Ops Internal", email: "internal@test.com", password: "internal123", role: "internal_user" });

  const plans = [];
  for (const p of SERVICE_PLANS) {
    plans.push(await ensurePlan(p));
  }

  const now = new Date();
  const in365 = new Date(now);
  in365.setDate(in365.getDate() + 365);

  await prisma.discount.upsert({
    where: { id: "seed-discount-gold" },
    update: {
      type: "percentage",
      value: 15,
      minPurchase: 300,
      startDate: now,
      endDate: in365,
    },
    create: {
      id: "seed-discount-gold",
      type: "percentage",
      value: 15,
      minPurchase: 300,
      startDate: now,
      endDate: in365,
    },
  }).catch(async () => {
    const existing = await prisma.discount.findFirst({ where: { type: "percentage", value: 15 } });
    if (!existing) {
      await prisma.discount.create({
        data: { type: "percentage", value: 15, minPurchase: 300, startDate: now, endDate: in365 },
      });
    }
  });

  const customers = [];
  for (let i = 1; i <= 100; i += 1) {
    const id = String(i).padStart(3, "0");
    const user = await ensureUser({
      name: `Customer ${id}`,
      email: `customer${id}@test.com`,
      password: "test123",
      role: "customer",
    });
    customers.push(user);
  }

  for (const customer of customers) {
    const subCount = rnd(2, 4);
    const assignedPlans = pickManyUnique(plans, subCount);
    for (const plan of assignedPlans) {
      await upsertSubscriptionWithBilling({ userId: customer.id, plan });
    }
  }

  const counts = {
    users: await prisma.user.count(),
    plans: await prisma.plan.count(),
    subscriptions: await prisma.subscription.count(),
    invoices: await prisma.invoice.count(),
    payments: await prisma.payment.count(),
  };

  console.log("Seed complete:", counts);
  console.log("Login examples: admin@test.com/admin123, customer001@test.com/test123");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
