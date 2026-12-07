const express = require('express');
const { body } = require('express-validator');
const userController = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const { validateRequest } = require('../middleware/errorMiddleware');

const router = express.Router();

router.use(protect);

router.get(
  '/search/citizens',
  authorizeRoles('TRAFFIC_POLICE', 'ADMIN'),
  userController.searchCitizens
);

router.get('/', authorizeRoles('ADMIN'), userController.getUsers);

router.post(
  '/',
  authorizeRoles('ADMIN'),
  [
    body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Full name is required'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('mobile')
      .trim()
      .matches(/^[0-9+\-\s]{7,15}$/)
      .withMessage('Valid mobile number is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('role')
      .isIn(['TRAFFIC_POLICE', 'ADMIN'])
      .withMessage('Privileged account role must be TRAFFIC_POLICE or ADMIN'),
    body('badgeNumber').optional().trim().isLength({ max: 40 }),
    validateRequest,
  ],
  userController.createPrivilegedUser
);

router.patch(
  '/:id/status',
  authorizeRoles('ADMIN'),
  [
    body('isActive').isBoolean().withMessage('isActive boolean value is required'),
    validateRequest,
  ],
  userController.updateUserStatus
);

module.exports = router;
