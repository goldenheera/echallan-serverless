const express = require('express');
const { body } = require('express-validator');
const paymentController = require('../controllers/paymentController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const { validateRequest } = require('../middleware/errorMiddleware');
const { PAYMENT_METHODS } = require('../models/Payment');

const router = express.Router();

router.use(protect);

router.post(
  '/simulate',
  authorizeRoles('CITIZEN', 'ADMIN'),
  [
    body('challanId').notEmpty().withMessage('challanId is required'),
    body('paymentMethod')
      .optional()
      .isIn(PAYMENT_METHODS)
      .withMessage(`paymentMethod must be one of: ${PAYMENT_METHODS.join(', ')}`),
    validateRequest,
  ],
  paymentController.simulatePayment
);

router.get('/', paymentController.getPayments);
router.get('/receipt/:id', paymentController.getPaymentReceipt);
router.get('/:id', paymentController.getPaymentById);

module.exports = router;
