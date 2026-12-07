const mongoose = require('mongoose');
const { VIOLATION_TYPES, normalizeVehicleNumber } = require('../utils/generateChallanId');

const CHALLAN_STATUSES = ['PENDING', 'PAID', 'DISPUTED'];

const challanSchema = new mongoose.Schema(
  {
    challanId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    vehicleNumber: {
      type: String,
      required: [true, 'Vehicle registration number is required'],
      trim: true,
      set: normalizeVehicleNumber,
    },
    ownerName: {
      type: String,
      required: [true, 'Vehicle owner name is required'],
      trim: true,
      maxlength: [120, 'Owner name cannot exceed 120 characters'],
    },
    citizenId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    violationType: {
      type: String,
      required: [true, 'Violation type is required'],
      enum: {
        values: VIOLATION_TYPES,
        message: 'Invalid traffic violation type',
      },
    },
    description: {
      type: String,
      required: [true, 'Violation description is required'],
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    fineAmount: {
      type: Number,
      required: [true, 'Fine amount is required'],
      min: [1, 'Fine amount must be greater than 0'],
      max: [100000, 'Fine amount exceeds maximum threshold'],
    },
    location: {
      type: String,
      required: [true, 'Violation location is required'],
      trim: true,
      maxlength: [200, 'Location cannot exceed 200 characters'],
    },
    violationDate: {
      type: Date,
      required: [true, 'Violation date is required'],
    },
    remarks: {
      type: String,
      trim: true,
      default: '',
      maxlength: [400, 'Remarks cannot exceed 400 characters'],
    },
    status: {
      type: String,
      enum: CHALLAN_STATUSES,
      default: 'PENDING',
    },
    paidAt: {
      type: Date,
      default: null,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

challanSchema.index({ vehicleNumber: 1, status: 1 });
challanSchema.index({ citizenId: 1, status: 1 });
challanSchema.index({ createdBy: 1, createdAt: -1 });
challanSchema.index({ violationType: 1 });
challanSchema.index({ violationDate: -1 });
challanSchema.index({ createdAt: -1 });

challanSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

const Challan = mongoose.model('Challan', challanSchema);

module.exports = { Challan, CHALLAN_STATUSES };
