const jwt = require('jsonwebtoken');
const { User } = require('../models/User');
const { Challan } = require('../models/Challan');
const { AppError } = require('../middleware/errorMiddleware');
const { normalizeVehicleNumber } = require('../utils/generateChallanId');
const auditService = require('./auditService');

const signJwtToken = (user) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new AppError('JWT_SECRET is not configured on the server', 500);
  }
  return jwt.sign(
    {
      id: user._id.toString(),
      role: user.role,
    },
    secret,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    }
  );
};

const linkUnassignedChallansForVehicles = async (userId, vehicleNumbers) => {
  if (!Array.isArray(vehicleNumbers) || vehicleNumbers.length === 0) return;
  await Challan.updateMany(
    {
      vehicleNumber: { $in: vehicleNumbers },
      citizenId: null,
    },
    {
      $set: { citizenId: userId },
    }
  );
};

const registerCitizen = async ({ name, email, mobile, password, vehicleNumber }, ipAddress) => {
  const normalizedEmail = email.trim().toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail });

  if (existing) {
    throw new AppError('An account with this email address already exists', 409);
  }

  const normalizedVehicle = normalizeVehicleNumber(vehicleNumber);
  const vehicleNumbers = normalizedVehicle ? [normalizedVehicle] : [];

  // Public registration is strictly restricted to CITIZEN role.
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    mobile: mobile.trim(),
    password,
    role: 'CITIZEN',
    vehicleNumbers,
    isActive: true,
  });

  if (vehicleNumbers.length > 0) {
    await linkUnassignedChallansForVehicles(user._id, vehicleNumbers);
  }

  const token = signJwtToken(user);

  await auditService.recordAuditEvent({
    userId: user._id,
    userName: user.name,
    userRole: user.role,
    action: 'USER_REGISTERED',
    resource: 'AUTH',
    resourceId: user._id.toString(),
    details: {
      email: user.email,
      vehicleNumbers: user.vehicleNumbers,
    },
    ipAddress,
  });

  return { user: user.toJSON(), token };
};

const loginUser = async ({ email, password }, ipAddress) => {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select('+password');

  if (!user) {
    await auditService.recordAuditEvent({
      userId: null,
      userName: normalizedEmail,
      userRole: 'ANONYMOUS',
      action: 'LOGIN_FAILED',
      resource: 'AUTH',
      resourceId: normalizedEmail,
      details: { reason: 'Account not found' },
      ipAddress,
    });
    throw new AppError('Invalid email or password', 401);
  }

  const isPasswordMatch = await user.comparePassword(password);
  if (!isPasswordMatch) {
    await auditService.recordAuditEvent({
      userId: user._id,
      userName: user.name,
      userRole: user.role,
      action: 'LOGIN_FAILED',
      resource: 'AUTH',
      resourceId: user._id.toString(),
      details: { reason: 'Invalid credentials', email: user.email },
      ipAddress,
    });
    throw new AppError('Invalid email or password', 401);
  }

  if (!user.isActive) {
    await auditService.recordAuditEvent({
      userId: user._id,
      userName: user.name,
      userRole: user.role,
      action: 'LOGIN_FAILED',
      resource: 'AUTH',
      resourceId: user._id.toString(),
      details: { reason: 'Account deactivated', email: user.email },
      ipAddress,
    });
    throw new AppError('Your account has been deactivated. Contact an administrator.', 403);
  }

  const token = signJwtToken(user);

  await auditService.recordAuditEvent({
    userId: user._id,
    userName: user.name,
    userRole: user.role,
    action: 'LOGIN_SUCCESS',
    resource: 'AUTH',
    resourceId: user._id.toString(),
    details: { email: user.email },
    ipAddress,
  });

  return { user: user.toJSON(), token };
};

const logoutUser = async (user, ipAddress) => {
  if (user) {
    await auditService.recordAuditEvent({
      userId: user._id,
      userName: user.name,
      userRole: user.role,
      action: 'LOGOUT',
      resource: 'AUTH',
      resourceId: user._id.toString(),
      details: { email: user.email },
      ipAddress,
    });
  }
};

const getCurrentUser = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }
  return user.toJSON();
};

const updateUserProfile = async (userId, { name, mobile, vehicleNumbers }, ipAddress) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  const previousVehicles = [...user.vehicleNumbers];

  if (name !== undefined) user.name = name.trim();
  if (mobile !== undefined) user.mobile = mobile.trim();
  if (Array.isArray(vehicleNumbers)) {
    user.vehicleNumbers = vehicleNumbers
      .map((v) => normalizeVehicleNumber(v))
      .filter(Boolean);
  }

  await user.save();

  if (user.vehicleNumbers.length > 0) {
    await linkUnassignedChallansForVehicles(user._id, user.vehicleNumbers);
  }

  await auditService.recordAuditEvent({
    userId: user._id,
    userName: user.name,
    userRole: user.role,
    action: 'PROFILE_UPDATED',
    resource: 'USER',
    resourceId: user._id.toString(),
    details: {
      previousVehicles,
      updatedVehicles: user.vehicleNumbers,
    },
    ipAddress,
  });

  return user.toJSON();
};

module.exports = {
  registerCitizen,
  loginUser,
  logoutUser,
  getCurrentUser,
  updateUserProfile,
};
