const authService = require('../services/authService');
const { extractClientIp } = require('../middleware/authMiddleware');

const buildCookieOptions = (rememberMe = true) => {
  const isProduction = process.env.NODE_ENV === 'production';
  const cookieSecure = process.env.COOKIE_SECURE === 'true' || isProduction;
  const base = {
    httpOnly: true,
    sameSite: cookieSecure ? 'none' : 'lax',
    secure: cookieSecure,
    path: '/',
  };
  if (rememberMe) {
    base.maxAge = 7 * 24 * 60 * 60 * 1000;
  }
  return base;
};

const register = async (req, res, next) => {
  try {
    const ipAddress = extractClientIp(req);
    const { user, token } = await authService.registerCitizen(req.body, ipAddress);
    res.cookie('token', token, buildCookieOptions(true));
    res.status(201).json({
      success: true,
      message: 'Citizen account registered successfully',
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const ipAddress = extractClientIp(req);
    const { rememberMe = true } = req.body;
    const { user, token } = await authService.loginUser(req.body, ipAddress);
    res.cookie('token', token, buildCookieOptions(Boolean(rememberMe)));
    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

const logout = async (req, res, next) => {
  try {
    const ipAddress = extractClientIp(req);
    await authService.logoutUser(req.user, ipAddress);
    res.clearCookie('token', {
      httpOnly: true,
      sameSite: process.env.COOKIE_SECURE === 'true' ? 'none' : 'lax',
      secure: process.env.COOKIE_SECURE === 'true',
      path: '/',
    });
    res.status(200).json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res, next) => {
  try {
    const user = await authService.getCurrentUser(req.user._id);
    res.status(200).json({
      success: true,
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const ipAddress = extractClientIp(req);
    const user = await authService.updateUserProfile(req.user._id, req.body, ipAddress);
    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  logout,
  getMe,
  updateProfile,
};
