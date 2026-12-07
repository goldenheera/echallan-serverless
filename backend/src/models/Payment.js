const mongoose = require('mongoose');

const PAYMENT_METHODS = ['UPI', 'CREDIT_CARD', 'DEBIT_CARD', 'NET_BANKING', 'SIMULATED_GATEWAY'];
const PAYMENT_STATUSES = ['SUCCESS', 'FAILED', 'PENDING'];

const paymentSchema = new mongoose.Schema(
  {
    transactionId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    challanId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Challan',
      required: true,
    },
    challanNumber: {
      type: String,
      required: true,
      trim: true,
    },
    citizenId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: [1, 'Payment amount must be positive'],
    },
    paymentMethod: {
      type: String,
      enum: PAYMENT_METHODS,
      required: true,
      default: 'SIMULATED_GATEWAY',
    },
    paymentStatus: {
      type: String,
      enum: PAYMENT_STATUSES,
      default: 'SUCCESS',
    },
    transactionDate: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate successful payments for the same challan at the database level
paymentSchema.index(
  { challanId: 1 },
  {
    unique: true,
    partialFilterExpression: { paymentStatus: 'SUCCESS' },
  }
);
paymentSchema.index({ citizenId: 1, transactionDate: -1 });
paymentSchema.index({ transactionDate: -1 });

paymentSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

const Payment = mongoose.model('Payment', paymentSchema);

module.exports = { Payment, PAYMENT_METHODS, PAYMENT_STATUSES };
