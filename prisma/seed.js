const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...\n');

  // ── 1. Users ──
  const hashedPassword = await bcrypt.hash('test123', 10);

  const raj = await prisma.user.upsert({
    where: { email: 'raj@test.com' },
    update: {},
    create: {
      name: 'Raj Patel',
      email: 'raj@test.com',
      password: hashedPassword,
      role: 'user',
    },
  });
  console.log(`✅ User: ${raj.name} (${raj.email})`);

  const priya = await prisma.user.upsert({
    where: { email: 'priya@test.com' },
    update: {},
    create: {
      name: 'Priya Shah',
      email: 'priya@test.com',
      password: hashedPassword,
      role: 'user',
    },
  });
  console.log(`✅ User: ${priya.name} (${priya.email})`);

  // ── 2. Tax ──
  const gst = await prisma.tax.create({
    data: {
      name: 'GST',
      percentage: 18,
    },
  });
  console.log(`✅ Tax:  ${gst.name} (${gst.percentage}%)`);

  // ── 3. Discount ──
  const now = new Date();
  const oneYearLater = new Date(now);
  oneYearLater.setFullYear(oneYearLater.getFullYear() + 1);

  const discount = await prisma.discount.create({
    data: {
      type: 'percentage',
      value: 10,
      startDate: now,
      endDate: oneYearLater,
      minPurchase: 500,
    },
  });
  console.log(`✅ Discount: ${discount.value}% off (min ₹${discount.minPurchase})`);

  // ── 4. Plans ──
  const starter = await prisma.plan.create({
    data: {
      name: 'Starter',
      price: 599,
      billingPeriod: 'Monthly',
      startDate: new Date('2025-01-01'),
      endDate: new Date('2025-12-31'),
    },
  });
  console.log(`✅ Plan: ${starter.name} — ₹${starter.price}/mo`);

  const growth = await prisma.plan.create({
    data: {
      name: 'Growth',
      price: 4999,
      billingPeriod: 'Yearly',
      startDate: new Date('2025-01-01'),
      endDate: new Date('2025-12-31'),
    },
  });
  console.log(`✅ Plan: ${growth.name} — ₹${growth.price}/yr`);

  // ── 5. Products ──
  const monthlyPlan = await prisma.product.create({
    data: {
      name: 'Monthly Plan',
      type: 'Digital',
      salesPrice: 599,
      costPrice: 300,
    },
  });
  console.log(`✅ Product: ${monthlyPlan.name} (${monthlyPlan.type})`);

  const enterprisePack = await prisma.product.create({
    data: {
      name: 'Enterprise Pack',
      type: 'Service',
      salesPrice: 9999,
      costPrice: 5000,
    },
  });
  console.log(`✅ Product: ${enterprisePack.name} (${enterprisePack.type})`);

  console.log('\n🎉 Seed complete! Inserted:');
  console.log('   2 Users, 1 Tax, 1 Discount, 2 Plans, 2 Products');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
