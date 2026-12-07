const express = require('express');
const { body } = require('express-validator');
const challanController = require('../controllers/challanController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const { validateRequest } = require('../middleware/errorMiddleware');
const { VIOLATION_TYPES } = require('../utils/generateChallanId');
const { CHALLAN_STATUSES } = require('../models/Challan');

const router = express.Router();

router.get('/catalog', challanController.getViolationCatalog);
router.get('/vehicle/:vehicleNumber', optionalAuth, challanController.getChallansByVehicle);

router.use(protect);

router.post(
  '/',
  authorizeRoles('TRAFFIC_POLICE', 'ADMIN'),
  [
    body('vehicleNumber')
      .trim()
      .isLength({ min: 4, max: 20 })
      .withMessage('Vehicle registration number must be 4–20 characters'),
    body('ownerName')
      .trim()
      .isLength({ min: 2, max: 120 })
      .withMessage('Owner name is required'),
    body('violationType')
      .isIn(VIOLATION_TYPES)
      .withMessage('Please select a valid violation type'),
    body('description')
      .trim()
      .isLength({ min: 5, max: 500 })
      .withMessage('Description must be 5–500 characters'),
    body('fineAmount')
      .isFloat({ min: 1, max: 100000 })
      .withMessage('Fine amount must be between 1 and 100,000'),
    body('location')
      .trim()
      .isLength({ min: 3, max: 200 })
      .withMessage('Location must be 3–200 characters'),
    body('violationDate')
      .isISO8601()
      .withMessage('Valid violation date is required'),
    body('remarks')
      .optional({ values: 'falsy' })
      .trim()
      .isLength({ max: 400 })
      .withMessage('Remarks cannot exceed 400 characters'),
    validateRequest,
  ],
  challanController.createChallan
);

router.get('/', challanController.getChallans);
router.get('/:id', challanController.getChallanById);

router.put(
  '/:id',
  authorizeRoles('TRAFFIC_POLICE', 'ADMIN'),
  [
    body('ownerName').optional().trim().isLength({ min: 2, max: 120 }),
    body('violationType').optional().isIn(VIOLATION_TYPES),
    body('description').optional().trim().isLength({ min: 5, max: 500 }),
    body('fineAmount').optional().isFloat({ min: 1, max: 100000 }),
    body('location').optional().trim().isLength({ min: 3, max: 200 }),
    body('violationDate').optional().isISO8601(),
    body('remarks').optional().trim().isLength({ max: 400 }),
    validateRequest,
  ],
  challanController.updateChallan
);

router.patch(
  '/:id/status',
  [
    body('status')
      .toUpperCase()
      .isIn(CHALLAN_STATUSES)
      .withMessage(`Status must be one of: ${CHALLAN_STATUSES.join(', ')}`),
    body('remarks').optional().trim().isLength({ max: 400 }),
    validateRequest,
  ],
  challanController.updateChallanStatus
);

module.exports = router;
