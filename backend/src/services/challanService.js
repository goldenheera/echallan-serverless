const mongoose = require('mongoose');
const { Challan } = require('../models/Challan');
const { Payment } = require('../models/Payment');
const { User } = require('../models/User');
const { AppError } = require('../middleware/errorMiddleware');
const {
  generateChallanId,
  normalizeVehicleNumber,
} = require('../utils/generateChallanId');
const auditService = require('./auditService');

const buildCitizenOwnershipFilter = (user) => {
  const conditions = [{ citizenId: user._id }];
  if (Array.isArray(user.vehicleNumbers) && user.vehicleNumbers.length > 0) {
    conditions.push({ vehicleNumber: { $in: user.vehicleNumbers } });
  }
  return { $or: conditions };
};

const verifyCitizenOwnership = (challan, user) => {
  const matchesCitizenId =
    challan.citizenId &&
    (challan.citizenId._id || challan.citizenId).toString() === user._id.toString();
  const matchesVehicle =
    Array.isArray(user.vehicleNumbers) &&
    user.vehicleNumbers.includes(challan.vehicleNumber);

  return matchesCitizenId || matchesVehicle;
};

const maskOwnerName = (name) => {
  if (!name) return 'Registered Owner';
  return name
    .split(' ')
    .filter(Boolean)
    .map((part) => (part.length <= 2 ? `${part[0]}*` : `${part[0]}${'*'.repeat(part.length - 2)}${part[part.length - 1]}`))
    .join(' ');
};

const createChallan = async (payload, officer, ipAddress) => {
  const normalizedVehicle = normalizeVehicleNumber(payload.vehicleNumber);
  if (!normalizedVehicle) {
    throw new AppError('Valid vehicle registration number is required', 400);
  }

  // Link citizen automatically if a registered citizen owns this vehicle number
  const matchedCitizen = await User.findOne({
    role: 'CITIZEN',
    vehicleNumbers: normalizedVehicle,
  });

  let challanId = generateChallanId();
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const exists = await Challan.exists({ challanId });
    if (!exists) break;
    challanId = generateChallanId();
  }

  const challan = await Challan.create({
    challanId,
    vehicleNumber: normalizedVehicle,
    ownerName: payload.ownerName.trim(),
    citizenId: matchedCitizen ? matchedCitizen._id : null,
    createdBy: officer._id,
    violationType: payload.violationType,
    description: payload.description.trim(),
    fineAmount: Number(payload.fineAmount),
    location: payload.location.trim(),
    violationDate: new Date(payload.violationDate),
    remarks: (payload.remarks || '').trim(),
    status: 'PENDING',
  });

  await auditService.recordAuditEvent({
    userId: officer._id,
    userName: officer.name,
    userRole: officer.role,
    action: 'CHALLAN_CREATED',
    resource: 'CHALLAN',
    resourceId: challan.challanId,
    details: {
      vehicleNumber: challan.vehicleNumber,
      violationType: challan.violationType,
      fineAmount: challan.fineAmount,
      location: challan.location,
      linkedCitizenId: challan.citizenId ? challan.citizenId.toString() : null,
    },
    ipAddress,
  });

  return Challan.findById(challan._id)
    .populate('createdBy', 'name badgeNumber role')
    .populate('citizenId', 'name email mobile');
};

const listChallans = async (query, user) => {
  const {
    search = '',
    status = 'ALL',
    violationType = 'ALL',
    sortBy = 'createdAt',
    sortOrder = 'desc',
    page = 1,
    limit = 10,
    mineOnly = 'false',
  } = query;

  const filter = {};
  const andConditions = [];

  if (user.role === 'CITIZEN') {
    andConditions.push(buildCitizenOwnershipFilter(user));
  } else if (user.role === 'TRAFFIC_POLICE' && mineOnly === 'true') {
    andConditions.push({ createdBy: user._id });
  }

  if (status && status !== 'ALL') {
    andConditions.push({ status: status.toUpperCase() });
  }

  if (violationType && violationType !== 'ALL') {
    andConditions.push({ violationType });
  }

  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    andConditions.push({
      $or: [
        { challanId: regex },
        { vehicleNumber: regex },
        { ownerName: regex },
        { location: regex },
        { violationType: regex },
      ],
    });
  }

  if (andConditions.length > 0) {
    filter.$and = andConditions;
  }

  const allowedSortFields = ['createdAt', 'violationDate', 'fineAmount', 'status', 'challanId'];
  const safeSortField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
  const safeSortOrder = sortOrder === 'asc' ? 1 : -1;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
  const skip = (pageNum - 1) * limitNum;

  const [challans, total] = await Promise.all([
    Challan.find(filter)
      .populate('createdBy', 'name badgeNumber role')
      .populate('citizenId', 'name email mobile')
      .sort({ [safeSortField]: safeSortOrder })
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Challan.countDocuments(filter),
  ]);

  return {
    challans,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum) || 1,
    },
  };
};

const findChallanDocument = async (idOrChallanId) => {
  const normalizedId = String(idOrChallanId).trim();
  const query = mongoose.Types.ObjectId.isValid(normalizedId)
    ? { $or: [{ _id: normalizedId }, { challanId: normalizedId.toUpperCase() }] }
    : { challanId: normalizedId.toUpperCase() };

  return Challan.findOne(query)
    .populate('createdBy', 'name badgeNumber role')
    .populate('citizenId', 'name email mobile vehicleNumbers');
};

const getChallanById = async (idOrChallanId, user) => {
  const challan = await findChallanDocument(idOrChallanId);

  if (!challan) {
    throw new AppError('Challan record not found', 404);
  }

  if (user.role === 'CITIZEN' && !verifyCitizenOwnership(challan, user)) {
    throw new AppError('You are not authorized to view this challan record', 403);
  }

  const payment = await Payment.findOne({
    challanId: challan._id,
    paymentStatus: 'SUCCESS',
  }).lean();

  return { challan: challan.toJSON(), payment };
};

const getChallansByVehicleNumber = async (vehicleNumber, user = null) => {
  const normalizedVehicle = normalizeVehicleNumber(vehicleNumber);
  if (!normalizedVehicle || normalizedVehicle.length < 4) {
    throw new AppError('Please provide a valid vehicle registration number', 400);
  }

  const challans = await Challan.find({ vehicleNumber: normalizedVehicle })
    .populate('createdBy', 'name badgeNumber')
    .sort({ violationDate: -1 })
    .lean();

  const isPrivileged = user && (user.role === 'TRAFFIC_POLICE' || user.role === 'ADMIN');
  const isOwner =
    user &&
    user.role === 'CITIZEN' &&
    Array.isArray(user.vehicleNumbers) &&
    user.vehicleNumbers.includes(normalizedVehicle);

  if (isPrivileged || isOwner) {
    return {
      vehicleNumber: normalizedVehicle,
      accessLevel: 'FULL',
      challans,
    };
  }

  // Sanitized public summary so citizens can verify pending challans from the Home page without exposing PII
  const publicChallans = challans.map((c) => ({
    _id: c._id,
    challanId: c.challanId,
    vehicleNumber: c.vehicleNumber,
    ownerNameMasked: maskOwnerName(c.ownerName),
    violationType: c.violationType,
    fineAmount: c.fineAmount,
    location: c.location,
    violationDate: c.violationDate,
    status: c.status,
    createdAt: c.createdAt,
  }));

  return {
    vehicleNumber: normalizedVehicle,
    accessLevel: 'PUBLIC',
    challans: publicChallans,
  };
};

const updateChallan = async (idOrChallanId, updates, user, ipAddress) => {
  const challan = await findChallanDocument(idOrChallanId);

  if (!challan) {
    throw new AppError('Challan record not found', 404);
  }

  if (challan.status === 'PAID') {
    throw new AppError('Paid challans cannot be modified', 400);
  }

  const previousState = {
    ownerName: challan.ownerName,
    violationType: challan.violationType,
    fineAmount: challan.fineAmount,
    location: challan.location,
    remarks: challan.remarks,
  };

  if (updates.ownerName !== undefined) challan.ownerName = updates.ownerName.trim();
  if (updates.violationType !== undefined) challan.violationType = updates.violationType;
  if (updates.description !== undefined) challan.description = updates.description.trim();
  if (updates.fineAmount !== undefined) challan.fineAmount = Number(updates.fineAmount);
  if (updates.location !== undefined) challan.location = updates.location.trim();
  if (updates.violationDate !== undefined) challan.violationDate = new Date(updates.violationDate);
  if (updates.remarks !== undefined) challan.remarks = updates.remarks.trim();

  if (updates.vehicleNumber !== undefined) {
    const normalizedVehicle = normalizeVehicleNumber(updates.vehicleNumber);
    if (normalizedVehicle) {
      challan.vehicleNumber = normalizedVehicle;
      const matchedCitizen = await User.findOne({
        role: 'CITIZEN',
        vehicleNumbers: normalizedVehicle,
      });
      challan.citizenId = matchedCitizen ? matchedCitizen._id : null;
    }
  }

  await challan.save();

  await auditService.recordAuditEvent({
    userId: user._id,
    userName: user.name,
    userRole: user.role,
    action: 'CHALLAN_UPDATED',
    resource: 'CHALLAN',
    resourceId: challan.challanId,
    details: {
      previousState,
      updatedFields: Object.keys(updates),
      fineAmount: challan.fineAmount,
      violationType: challan.violationType,
    },
    ipAddress,
  });

  return findChallanDocument(challan._id);
};

const updateChallanStatus = async (idOrChallanId, status, remarks, user, ipAddress) => {
  const challan = await findChallanDocument(idOrChallanId);

  if (!challan) {
    throw new AppError('Challan record not found', 404);
  }

  const targetStatus = status.toUpperCase();

  if (user.role === 'CITIZEN') {
    if (!verifyCitizenOwnership(challan, user)) {
      throw new AppError('You are not authorized to update this challan', 403);
    }
    if (challan.status !== 'PENDING' || targetStatus !== 'DISPUTED') {
      throw new AppError('Citizens may only raise a dispute on a pending challan', 403);
    }
  } else {
    if (challan.status === 'PAID' && user.role !== 'ADMIN') {
      throw new AppError('Only an administrator can modify the status of a paid challan', 403);
    }
    if (targetStatus === 'PAID' && user.role !== 'ADMIN') {
      throw new AppError('Challans must be settled via the payment workflow', 400);
    }
  }

  const previousStatus = challan.status;
  challan.status = targetStatus;
  if (remarks !== undefined && remarks.trim() !== '') {
    challan.remarks = remarks.trim();
  }
  if (targetStatus !== 'PAID') {
    challan.paidAt = null;
  }

  await challan.save();

  await auditService.recordAuditEvent({
    userId: user._id,
    userName: user.name,
    userRole: user.role,
    action: 'CHALLAN_STATUS_UPDATED',
    resource: 'CHALLAN',
    resourceId: challan.challanId,
    details: {
      previousStatus,
      newStatus: targetStatus,
      remarks: challan.remarks,
    },
    ipAddress,
  });

  return findChallanDocument(challan._id);
};

module.exports = {
  createChallan,
  listChallans,
  getChallanById,
  getChallansByVehicleNumber,
  updateChallan,
  updateChallanStatus,
  verifyCitizenOwnership,
  buildCitizenOwnershipFilter,
};
