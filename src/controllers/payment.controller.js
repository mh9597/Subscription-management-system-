const prisma = require('../config/db');
const { sendError } = require('../config/errorHelper');
const { hasGlobalAccess } = require('../utils/roles');

const PAYMENT_METHOD_TYPES = ['card', 'qr', 'bank'];

const canAccessAll = (req) => hasGlobalAccess(req.user?.role);

const resolveTargetUserId = (req, requestedUserId) => {
  if (canAccessAll(req) && requestedUserId) return requestedUserId;
  return req.user.userId;
};

const getPayments = async (req, res) => {
  try {
    const where = canAccessAll(req) ? {} : { invoice: { subscription: { userId: req.user.userId } } };
    const payments = await prisma.payment.findMany({
      where,
      include: {
        invoice: {
          include: {
            subscription: {
              include: {
                user: { select: { id: true, name: true, email: true } },
                plan: { select: { id: true, name: true } },
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.status(200).json({ data: payments, message: 'Payments fetched successfully' });
  } catch (err) {
    sendError(res, 500, 'Server error', err);
  }
};

const createPayment = async (req, res) => {
  try {
    const { invoiceId, amount, method } = req.body;
    if (!invoiceId || amount == null || !method) {
      return sendError(res, 400, 'invoiceId, amount and method are required.');
    }

    const parsedAmount = parseFloat(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      return sendError(res, 400, 'amount must be a valid positive number.');
    }

    const paymentResult = await prisma.$transaction(async (tx) => {
      const invoiceWhere = canAccessAll(req)
        ? { id: invoiceId }
        : { id: invoiceId, subscription: { userId: req.user.userId } };

      const invoice = await tx.invoice.findFirst({
        where: invoiceWhere,
        select: {
          id: true,
          status: true,
          totalAmount: true,
          subscription: { select: { status: true } },
          payments: { select: { amount: true } },
        },
      });
      if (!invoice) {
        return { error: { status: 404, message: 'Invoice not found.' } };
      }

      const subscriptionStatus = String(invoice.subscription?.status || '').toLowerCase();
      if (['cancelled', 'expired'].includes(subscriptionStatus)) {
        return { error: { status: 400, message: 'Cannot record payment for cancelled or expired subscriptions.' } };
      }

      const normalizedStatus = String(invoice.status || '').toLowerCase();
      if (normalizedStatus === 'paid') {
        return { error: { status: 400, message: 'Invoice is already paid.' } };
      }

      const paidSoFar = invoice.payments.reduce((sum, p) => sum + Number(p.amount || 0), 0);
      const nextPaidTotal = paidSoFar + parsedAmount;
      const totalAmount = Number(invoice.totalAmount || 0);

      if (nextPaidTotal - totalAmount > 0.000001) {
        return {
          error: {
            status: 400,
            message: `Payment exceeds outstanding balance. Remaining amount is ${(totalAmount - paidSoFar).toFixed(2)}.`,
          },
        };
      }

      const isFullyPaid = totalAmount - nextPaidTotal <= 0.000001;
      const nextInvoiceStatus = isFullyPaid ? 'paid' : 'pending';

      const payment = await tx.payment.create({
        data: { invoiceId, amount: parsedAmount, method },
      });

      const updatedInvoice = await tx.invoice.update({
        where: { id: invoiceId },
        data: { status: nextInvoiceStatus },
      });

      return {
        payment,
        invoice: updatedInvoice,
        totals: {
          paidSoFar,
          paidNow: parsedAmount,
          paidTotal: nextPaidTotal,
          remaining: Math.max(0, totalAmount - nextPaidTotal),
        },
      };
    });

    if (paymentResult.error) {
      return sendError(res, paymentResult.error.status, paymentResult.error.message);
    }

    res.status(201).json({
      data: paymentResult,
      message: 'Payment recorded successfully',
    });
  } catch (err) {
    sendError(res, 500, 'Server error', err);
  }
};

const getPaymentById = async (req, res) => {
  try {
    const { id } = req.params;
    const where = canAccessAll(req)
      ? { id }
      : { id, invoice: { subscription: { userId: req.user.userId } } };

    const payment = await prisma.payment.findFirst({
      where,
      include: {
        invoice: {
          include: {
            subscription: {
              include: {
                user: { select: { id: true, name: true, email: true } },
                plan: true,
              },
            },
          },
        },
      },
    });
    if (!payment) return sendError(res, 404, 'Payment not found.');
    res.status(200).json({ data: payment, message: 'Payment fetched successfully' });
  } catch (err) {
    sendError(res, 500, 'Server error', err);
  }
};

const getPaymentMethods = async (req, res) => {
  try {
    const userId = resolveTargetUserId(req, req.query.userId);
    const typeFilter = req.query.type ? String(req.query.type).toLowerCase() : null;
    if (typeFilter && !PAYMENT_METHOD_TYPES.includes(typeFilter)) {
      return sendError(res, 400, `type must be one of: ${PAYMENT_METHOD_TYPES.join(', ')}`);
    }

    const methods = await prisma.paymentMethod.findMany({
      where: {
        userId,
        ...(typeFilter && { type: typeFilter }),
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.status(200).json({ data: methods, message: 'Payment methods fetched successfully' });
  } catch (err) {
    return sendError(res, 500, 'Server error', err);
  }
};

const getPaymentMethodById = async (req, res) => {
  try {
    const where = canAccessAll(req)
      ? { id: req.params.id }
      : { id: req.params.id, userId: req.user.userId };
    const method = await prisma.paymentMethod.findFirst({ where });
    if (!method) return sendError(res, 404, 'Payment method not found.');
    return res.status(200).json({ data: method, message: 'Payment method fetched successfully' });
  } catch (err) {
    return sendError(res, 500, 'Server error', err);
  }
};

const createPaymentMethod = async (req, res) => {
  try {
    const type = String(req.body?.type || '').toLowerCase();
    if (!PAYMENT_METHOD_TYPES.includes(type)) {
      return sendError(res, 400, `type must be one of: ${PAYMENT_METHOD_TYPES.join(', ')}`);
    }

    const userId = resolveTargetUserId(req, req.body?.userId);
    const payload = {
      userId,
      type,
      label: req.body?.label || null,
      provider: req.body?.provider || null,
      accountName: req.body?.accountName || null,
      cardLast4: req.body?.cardLast4 || null,
      expiryMonth: req.body?.expiryMonth ? Number(req.body.expiryMonth) : null,
      expiryYear: req.body?.expiryYear ? Number(req.body.expiryYear) : null,
      upiId: req.body?.upiId || null,
      bankName: req.body?.bankName || null,
      accountNumber: req.body?.accountNumber || null,
      ifsc: req.body?.ifsc || null,
      isDefault: Boolean(req.body?.isDefault),
    };

    if (payload.isDefault) {
      await prisma.paymentMethod.updateMany({
        where: { userId, isDefault: true },
        data: { isDefault: false },
      });
    }

    const method = await prisma.paymentMethod.create({ data: payload });
    return res.status(201).json({ data: method, message: 'Payment method created successfully' });
  } catch (err) {
    return sendError(res, 500, 'Server error', err);
  }
};

const updatePaymentMethod = async (req, res) => {
  try {
    const existingWhere = canAccessAll(req)
      ? { id: req.params.id }
      : { id: req.params.id, userId: req.user.userId };
    const existing = await prisma.paymentMethod.findFirst({ where: existingWhere });
    if (!existing) return sendError(res, 404, 'Payment method not found.');

    const nextType = req.body?.type ? String(req.body.type).toLowerCase() : undefined;
    if (nextType && !PAYMENT_METHOD_TYPES.includes(nextType)) {
      return sendError(res, 400, `type must be one of: ${PAYMENT_METHOD_TYPES.join(', ')}`);
    }

    const data = {
      ...(nextType && { type: nextType }),
      ...(req.body?.label !== undefined && { label: req.body.label }),
      ...(req.body?.provider !== undefined && { provider: req.body.provider }),
      ...(req.body?.accountName !== undefined && { accountName: req.body.accountName }),
      ...(req.body?.cardLast4 !== undefined && { cardLast4: req.body.cardLast4 }),
      ...(req.body?.expiryMonth !== undefined && { expiryMonth: req.body.expiryMonth ? Number(req.body.expiryMonth) : null }),
      ...(req.body?.expiryYear !== undefined && { expiryYear: req.body.expiryYear ? Number(req.body.expiryYear) : null }),
      ...(req.body?.upiId !== undefined && { upiId: req.body.upiId }),
      ...(req.body?.bankName !== undefined && { bankName: req.body.bankName }),
      ...(req.body?.accountNumber !== undefined && { accountNumber: req.body.accountNumber }),
      ...(req.body?.ifsc !== undefined && { ifsc: req.body.ifsc }),
      ...(req.body?.isDefault !== undefined && { isDefault: Boolean(req.body.isDefault) }),
    };

    if (data.isDefault) {
      await prisma.paymentMethod.updateMany({
        where: { userId: existing.userId, isDefault: true, NOT: { id: existing.id } },
        data: { isDefault: false },
      });
    }

    const method = await prisma.paymentMethod.update({ where: { id: existing.id }, data });
    return res.status(200).json({ data: method, message: 'Payment method updated successfully' });
  } catch (err) {
    return sendError(res, 500, 'Server error', err);
  }
};

const deletePaymentMethod = async (req, res) => {
  try {
    const where = canAccessAll(req)
      ? { id: req.params.id }
      : { id: req.params.id, userId: req.user.userId };
    const existing = await prisma.paymentMethod.findFirst({ where });
    if (!existing) return sendError(res, 404, 'Payment method not found.');
    await prisma.paymentMethod.delete({ where: { id: existing.id } });
    return res.status(200).json({ data: null, message: 'Payment method deleted successfully' });
  } catch (err) {
    return sendError(res, 500, 'Server error', err);
  }
};

const getBankAccounts = async (req, res) => {
  req.query.type = 'bank';
  return getPaymentMethods(req, res);
};

const createBankAccount = async (req, res) => {
  req.body.type = 'bank';
  return createPaymentMethod(req, res);
};

const updateBankAccount = async (req, res) => {
  if (req.body?.type && String(req.body.type).toLowerCase() !== 'bank') {
    return sendError(res, 400, "Bank account endpoint only supports type='bank'.");
  }
  req.body.type = 'bank';
  return updatePaymentMethod(req, res);
};

const getBankAccountById = async (req, res) => {
  try {
    const where = canAccessAll(req)
      ? { id: req.params.id, type: 'bank' }
      : { id: req.params.id, userId: req.user.userId, type: 'bank' };
    const account = await prisma.paymentMethod.findFirst({ where });
    if (!account) return sendError(res, 404, 'Bank account not found.');
    return res.status(200).json({ data: account, message: 'Bank account fetched successfully' });
  } catch (err) {
    return sendError(res, 500, 'Server error', err);
  }
};

const deleteBankAccount = async (req, res) => {
  return deletePaymentMethod(req, res);
};

module.exports = {
  getPayments,
  getPaymentById,
  createPayment,
  getPaymentMethods,
  getPaymentMethodById,
  createPaymentMethod,
  updatePaymentMethod,
  deletePaymentMethod,
  getBankAccounts,
  getBankAccountById,
  createBankAccount,
  updateBankAccount,
  deleteBankAccount,
};
