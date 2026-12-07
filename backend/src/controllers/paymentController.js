const paymentService = require('../services/paymentService');

const simulatePayment = async (req, res, next) => {
  try {
    const result = await paymentService.simulatePayment(
      req.body,
      req.user,
      req.clientIp
    );
    res.status(201).json({
      success: true,
      message: `Simulated payment ${result.payment.transactionId} completed successfully`,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getPayments = async (req, res, next) => {
  try {
    const result = await paymentService.listPayments(req.query, req.user);
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getPaymentById = async (req, res, next) => {
  try {
    const payment = await paymentService.getPaymentById(req.params.id, req.user);
    res.status(200).json({
      success: true,
      data: { payment },
    });
  } catch (error) {
    next(error);
  }
};

const getPaymentReceipt = async (req, res, next) => {
  try {
    const receipt = await paymentService.getPaymentReceipt(req.params.id, req.user);
    res.status(200).json({
      success: true,
      data: { receipt },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  simulatePayment,
  getPayments,
  getPaymentById,
  getPaymentReceipt,
};
