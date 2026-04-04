/**
 * invoiceService.js
 * Core business logic for invoice calculation.
 * applyDiscount, generateInvoice
 */

function applyDiscount(amount, discount) {
  const now = new Date();
  const start = new Date(discount.startDate);
  const end = new Date(discount.endDate);

  if (now < start || now > end) {
    throw new Error("Discount not applicable");
  }

  if (amount < discount.minPurchase) {
    throw new Error("Discount not applicable");
  }

  let discountAmount = 0;

  if (discount.type === "fixed") {
    discountAmount = discount.value;
  } else if (discount.type === "percentage") {
    discountAmount = (amount * discount.value) / 100;
  } else {
    throw new Error("Discount not applicable");
  }

  const finalAmount = Math.max(0, amount - discountAmount);

  return {
    discountAmount: parseFloat(discountAmount.toFixed(2)),
    finalAmount: parseFloat(finalAmount.toFixed(2)),
  };
}

async function generateInvoice(prisma, subscriptionId) {
  // 1. Fetch subscription with lines
  const subscription = await prisma.subscription.findUnique({
    where: { id: subscriptionId },
    include: { lines: true, plan: true, user: true },
  });

  if (!subscription) {
    throw new Error(`Subscription ${subscriptionId} not found`);
  }

  // 2. Base amount comes from the lines now (or fallback to plan price if no lines)
  let baseAmount = 0;
  if (subscription.lines && subscription.lines.length > 0) {
    baseAmount = subscription.lines.reduce((sum, line) => sum + line.totalAmount, 0);
  } else {
    // legacy fallback
    const tax = await prisma.tax.findFirst({ where: { isActive: true } });
    const taxRate = tax ? tax.percentage / 100 : 0;
    baseAmount = subscription.plan.price * (1 + taxRate);
  }

  // 3. Fetch first valid Discount
  const now = new Date();
  const discount = await prisma.discount.findFirst({
    where: {
      startDate: { lte: now },
      endDate: { gte: now },
    },
  });

  let amountAfterDiscount = baseAmount;

  if (discount) {
    try {
      const discountResult = applyDiscount(baseAmount, discount);
      amountAfterDiscount = discountResult.finalAmount;
    } catch (err) {
      // ignore validation rules breaking it
    }
  }

  // 4. Create invoice with lines
  const invoice = await prisma.invoice.create({
    data: {
      subscriptionId,
      totalAmount: amountAfterDiscount,
      status: "Draft",
      lines: {
        create: subscription.lines.map(l => ({
          productId: l.productId,
          quantity: l.quantity,
          unitPrice: l.unitPrice,
          taxAmount: l.taxAmount,
          totalAmount: l.totalAmount
        }))
      }
    },
  });

  return invoice;
}

module.exports = { applyDiscount, generateInvoice };
