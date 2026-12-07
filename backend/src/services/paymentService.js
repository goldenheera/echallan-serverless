const mongoose = require('mongoose');
const { Challan } = require('../models/Challan');
const { Payment } = require('../models/Payment');
const { AppError } = require('../middleware/errorMiddleware');
const { generateTransactionId } = require('../utils/generateChallanId');
const { verifyCitizenOwnership } = require('./challanService');
const auditService = require('./auditService');

/**
 * Simulates a government e-Challan fine payment safely.
 * Uses an atomic conditional update on Challan combined with a partial unique
 * index on Payment(challanId) and compensating rollback on failure, ensuring
 * duplicate-payment prevention on both standalone MongoDB and replica sets.
 */
const simulatePayment = async ({ challanId, paymentMethod = 'SIMULATED_GATEWAY' }, user, ipAddress) => {
  const lookupQuery = mongoose.Types.ObjectId.isValid(challanId)
    ? { $or: [{ _id: challanId }, { challanId: String(challanId).toUpperCase() }] }
    : { challanId: String(challanId).toUpperCase() };

  const existingChallan = await Challan.findOne(lookupQuery);
  if (!existingChallan) {
    throw new AppError('Challan record not found', 404);
  }

  if (user.role === 'CITIZEN' && !verifyCitizenOwnership(existingChallan, user)) {
    throw new AppError('You are not authorized to pay this challan', 403);
  }

  if (existingChallan.status === 'PAID') {
    throw new AppError('This challan has already been paid', 409);
  }

  const previousStatus = existingChallan.status;
  const paidAt = new Date();

  // Atomic conditional state transition prevents concurrent double payments
  const updatedChallan = await Challan.findOneAndUpdate(
    {
      _id: existingChallan._id,
      status: { $in: ['PENDING', 'DISPUTED'] },
    },
    {
      $set: {
        status: 'PAID',
        paidAt,
      },
    },
    { new: true }
  );

  if (!updatedChallan) {
    throw new AppError('This challan has already been settled', 409);
  }

  let transactionId = generateTransactionId();
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const exists = await Payment.exists({ transactionId });
    if (!exists) break;
    transactionId = generateTransactionId();
  }

  let payment;
  try {
    payment = await Payment.create({
      transactionId,
      challanId: updatedChallan._id,
      challanNumber: updatedChallan.challanId,
      citizenId: updatedChallan.citizenId || user._id,
      amount: updatedChallan.fineAmount,
      paymentMethod,
      paymentStatus: 'SUCCESS',
      transactionDate: paidAt,
    });
  } catch (err) {
    // Compensating rollback so Challan never stays PAID without a Payment record
    await Challan.findByIdAndUpdate(updatedChallan._id, {
      $set: { status: previousStatus, paidAt: null },
    });
    if (err.code === 11000) {
      throw new AppError('Duplicate payment detected for this challan', 409);
    }
    throw err;
  }

  await auditService.recordAuditEvent({
    userId: user._id,
    userName: user.name,
    userRole: user.role,
    action: 'PAYMENT_SIMULATED',
    resource: 'PAYMENT',
    resourceId: payment.transactionId,
    details: {
      challanId: updatedChallan.challanId,
      vehicleNumber: updatedChallan.vehicleNumber,
      amount: payment.amount,
      paymentMethod: payment.paymentMethod,
    },
    ipAddress,
  });

  return {
    payment: payment.toJSON(),
    challan: updatedChallan.toJSON(),
  };
};

const listPayments = async (query, user) => {
  const {
    search = '',
    paymentMethod = 'ALL',
    paymentStatus = 'ALL',
    page = 1,
    limit = 10,
  } = query;

  const filter = {};
  const andConditions = [];

  if (user.role === 'CITIZEN') {
    const ownedChallans = await Challan.find({
      $or: [
        { citizenId: user._id },
        ...(user.vehicleNumbers?.length ? [{ vehicleNumber: { $in: user.vehicleNumbers } }] : []),
      ],
    })
      .select('_id')
      .lean();

    const ownedChallanIds = ownedChallans.map((c) => c._id);
    andConditions.push({
      $or: [{ citizenId: user._id }, { challanId: { $in: ownedChallanIds } }],
    });
  }

  if (paymentMethod && paymentMethod !== 'ALL') {
    andConditions.push({ paymentMethod });
  }

  if (paymentStatus && paymentStatus !== 'ALL') {
    andConditions.push({ paymentStatus });
  }

  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    andConditions.push({
      $or: [{ transactionId: regex }, { challanNumber: regex }],
    });
  }

  if (andConditions.length > 0) {
    filter.$and = andConditions;
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
  const skip = (pageNum - 1) * limitNum;

  const [payments, total] = await Promise.all([
    Payment.find(filter)
      .populate('challanId', 'challanId vehicleNumber violationType location violationDate ownerName status')
      .populate('citizenId', 'name email mobile')
      .sort({ transactionDate: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Payment.countDocuments(filter),
  ]);

  return {
    payments,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum) || 1,
    },
  };
};

const findPaymentRecord = async (idOrTxnOrChallan) => {
  const query = mongoose.Types.ObjectId.isValid(idOrTxnOrChallan)
    ? {
        $or: [
          { _id: idOrTxnOrChallan },
          { challanId: idOrTxnOrChallan },
          { transactionId: String(idOrTxnOrChallan).toUpperCase() },
        ],
      }
    : {
        $or: [
          { transactionId: String(idOrTxnOrChallan).toUpperCase() },
          { challanNumber: String(idOrTxnOrChallan).toUpperCase() },
        ],
      };

  return Payment.findOne(query)
    .populate({
      path: 'challanId',
      populate: { path: 'createdBy', select: 'name badgeNumber' },
    })
    .populate('citizenId', 'name email mobile vehicleNumbers');
};

const checkPaymentOwnership = (payment, user) => {
  if (user.role !== 'CITIZEN') return true;
  if (payment.citizenId && (payment.citizenId._id || payment.citizenId).toString() === user._id.toString()) {
    return true;
  }
  if (payment.challanId) {
    return verifyCitizenOwnership(payment.challanId, user);
  }
  return false;
};

const getPaymentById = async (idOrTxn, user) => {
  const payment = await findPaymentRecord(idOrTxn);
  if (!payment) {
    throw new AppError('Payment record not found', 404);
  }
  if (!checkPaymentOwnership(payment, user)) {
    throw new AppError('You are not authorized to view this payment record', 403);
  }
  return payment.toJSON();
};

const getPaymentReceipt = async (idOrTxn, user) => {
  const payment = await findPaymentRecord(idOrTxn);
  if (!payment) {
    throw new AppError('Payment receipt not found', 404);
  }
  if (!checkPaymentOwnership(payment, user)) {
    throw new AppError('You are not authorized to access this payment receipt', 403);
  }

  const challan = payment.challanId;
  const citizen = payment.citizenId;

  return {
    receiptNumber: `RCPT-${payment.transactionId}`,
    portalName: 'E-Challan Smart Traffic Fine Management System (Demo Portal)',
    disclaimer:
      'SIMULATED PAYMENT RECEIPT FOR DEMONSTRATION PURPOSES ONLY. Not an official government tax or statutory document.',
    transactionId: payment.transactionId,
    transactionDate: payment.transactionDate,
    paymentMethod: payment.paymentMethod,
    paymentStatus: payment.paymentStatus,
    amountPaid: payment.amount,
    challan: challan
      ? {
          challanId: challan.challanId,
          vehicleNumber: challan.vehicleNumber,
          ownerName: challan.ownerName,
          violationType: challan.violationType,
          description: challan.description,
          location: challan.location,
          violationDate: challan.violationDate,
          issuedBy: challan.createdBy ? challan.createdBy.name : 'Traffic Enforcement Officer',
          badgeNumber: challan.createdBy ? challan.createdBy.badgeNumber : '',
        }
      : null,
    payer: citizen
      ? {
          name: citizen.name,
          email: citizen.email,
          mobile: citizen.mobile,
        }
      : {
          name: challan?.ownerName || 'Registered Citizen',
        },
  };
};

module.exports = {
  simulatePayment,
  listPayments,
  getPaymentById,
  getPaymentReceipt,
};
