const express = require('express');
const rateLimit = require('express-rate-limit');
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/errorMiddleware');

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: parseInt(process.env.AUTH_RATE_LIMIT_MAX || '100', 10),
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts from this IP. Please try again later.',
  },
});

router.post(
  '/register',
  authLimiter,
  [
    body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Full name must be 2–100 characters'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email address is required'),
    body('mobile')
      .trim()
      .matches(/^[0-9+\-\s]{7,15}$/)
      .withMessage('Valid mobile number (7–15 digits) is required'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters long'),
    body('vehicleNumber')
      .optional({ values: 'falsy' })
      .trim()
      .isLength({ min: 4, max: 20 })
      .withMessage('Vehicle number must be 4–20 characters'),
    validateRequest,
  ],
  authController.register
);

router.post(
  '/login',
  authLimiter,
  [
    body('email').isEmail().normalizeEmail().withMessage('Valid email address is required'),
    body('password').notEmpty().withMessage('Password is required'),
    validateRequest,
  ],
  authController.login
);

router.post('/logout', optionalAuth, authController.logout);
router.get('/me', protect, authController.getMe);

router.put(
  '/profile',
  protect,
  [
    body('name').optional().trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2–100 characters'),
    body('mobile')
      .optional()
      .trim()
      .matches(/^[0-9+\-\s]{7,15}$/)
      .withMessage('Valid mobile number is required'),
    body('vehicleNumbers')
      .optional()
      .isArray()
      .withMessage('vehicleNumbers must be an array of registration numbers'),
    validateRequest,
  ],
  authController.updateProfile
);

module.exports = router;
