const { User } = require('../models/User');
const { AppError } = require('../middleware/errorMiddleware');
const { normalizeVehicleNumber } = require('../utils/generateChallanId');
const auditService = require('./auditService');

const listUsers = async ({ search = '', role = 'ALL', isActive = 'ALL', page = 1, limit = 12 }) => {
  const filter = {};

  if (role && role !== 'ALL') {
    filter.role = role.toUpperCase();
  }

  if (isActive === 'true' || isActive === 'false') {
    filter.isActive = isActive === 'true';
  }

  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$or = [
      { name: regex },
      { email: regex },
      { mobile: regex },
      { vehicleNumbers: regex },
      { badgeNumber: regex },
    ];
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 12));
  const skip = (pageNum - 1) * limitNum;

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum).lean(),
    User.countDocuments(filter),
  ]);

  return {
    users,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum) || 1,
    },
  };
};

const createPrivilegedUser = async (
  { name, email, mobile, password, role, badgeNumber = '' },
  adminUser,
  ipAddress
) => {
  const normalizedEmail = email.trim().toLowerCase();
  const exists = await User.findOne({ email: normalizedEmail });
  if (exists) {
    throw new AppError('An account with this email already exists', 409);
  }

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    mobile: mobile.trim(),
    password,
    role,
    badgeNumber: badgeNumber.trim(),
    vehicleNumbers: [],
    isActive: true,
  });

  await auditService.recordAuditEvent({
    userId: adminUser._id,
    userName: adminUser.name,
    userRole: adminUser.role,
    action: 'USER_ROLE_CREATED',
    resource: 'USER',
    resourceId: user._id.toString(),
    details: {
      createdEmail: user.email,
      assignedRole: user.role,
      badgeNumber: user.badgeNumber,
    },
    ipAddress,
  });

  return user.toJSON();
};

const updateUserStatus = async (targetUserId, isActive, adminUser, ipAddress) => {
  if (targetUserId.toString() === adminUser._id.toString() && !isActive) {
    throw new AppError('Administrators cannot deactivate their own active session account', 400);
  }

  const user = await User.findById(targetUserId);
  if (!user) {
    throw new AppError('User account not found', 404);
  }

  const previousStatus = user.isActive;
  user.isActive = Boolean(isActive);
  await user.save();

  await auditService.recordAuditEvent({
    userId: adminUser._id,
    userName: adminUser.name,
    userRole: adminUser.role,
    action: user.isActive ? 'USER_ACTIVATED' : 'USER_DEACTIVATED',
    resource: 'USER',
    resourceId: user._id.toString(),
    details: {
      targetEmail: user.email,
      targetRole: user.role,
      previousStatus,
      newStatus: user.isActive,
    },
    ipAddress,
  });

  return user.toJSON();
};

const searchCitizensAndVehicles = async (search = '') => {
  const filter = { role: 'CITIZEN' };
  if (search && search.trim()) {
    const cleanVehicle = normalizeVehicleNumber(search);
    const regex = new RegExp(search.trim(), 'i');
    filter.$or = [
      { name: regex },
      { email: regex },
      { mobile: regex },
      { vehicleNumbers: regex },
      ...(cleanVehicle ? [{ vehicleNumbers: cleanVehicle }] : []),
    ];
  }

  const citizens = await User.find(filter)
    .select('name email mobile vehicleNumbers isActive createdAt')
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();

  return citizens;
};

module.exports = {
  listUsers,
  createPrivilegedUser,
  updateUserStatus,
  searchCitizensAndVehicles,
};
