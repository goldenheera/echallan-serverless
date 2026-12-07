const dashboardService = require('../services/dashboardService');

const getCitizenDashboard = async (req, res, next) => {
  try {
    const data = await dashboardService.getCitizenDashboard(req.user);
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

const getPoliceDashboard = async (req, res, next) => {
  try {
    const data = await dashboardService.getPoliceDashboard(req.user);
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

const getAdminDashboard = async (_req, res, next) => {
  try {
    const data = await dashboardService.getAdminDashboard();
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCitizenDashboard,
  getPoliceDashboard,
  getAdminDashboard,
};
