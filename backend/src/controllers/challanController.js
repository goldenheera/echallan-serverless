const challanService = require('../services/challanService');
const { VIOLATION_CATALOG } = require('../utils/generateChallanId');

const getViolationCatalog = (_req, res) => {
  res.status(200).json({
    success: true,
    disclaimer:
      'Sample fine amounts shown are fictional demonstration data for educational/portal simulation purposes only.',
    data: {
      violations: VIOLATION_CATALOG,
    },
  });
};

const createChallan = async (req, res, next) => {
  try {
    const challan = await challanService.createChallan(
      req.body,
      req.user,
      req.clientIp
    );
    res.status(201).json({
      success: true,
      message: `Challan ${challan.challanId} issued successfully`,
      data: { challan },
    });
  } catch (error) {
    next(error);
  }
};

const getChallans = async (req, res, next) => {
  try {
    const result = await challanService.listChallans(req.query, req.user);
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getChallanById = async (req, res, next) => {
  try {
    const result = await challanService.getChallanById(req.params.id, req.user);
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getChallansByVehicle = async (req, res, next) => {
  try {
    const result = await challanService.getChallansByVehicleNumber(
      req.params.vehicleNumber,
      req.user || null
    );
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const updateChallan = async (req, res, next) => {
  try {
    const challan = await challanService.updateChallan(
      req.params.id,
      req.body,
      req.user,
      req.clientIp
    );
    res.status(200).json({
      success: true,
      message: `Challan ${challan.challanId} updated successfully`,
      data: { challan },
    });
  } catch (error) {
    next(error);
  }
};

const updateChallanStatus = async (req, res, next) => {
  try {
    const { status, remarks } = req.body;
    const challan = await challanService.updateChallanStatus(
      req.params.id,
      status,
      remarks,
      req.user,
      req.clientIp
    );
    res.status(200).json({
      success: true,
      message: `Challan status updated to ${challan.status}`,
      data: { challan },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getViolationCatalog,
  createChallan,
  getChallans,
  getChallanById,
  getChallansByVehicle,
  updateChallan,
  updateChallanStatus,
};
