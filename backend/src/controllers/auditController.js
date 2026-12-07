const auditService = require('../services/auditService');

const getAuditLogs = async (req, res, next) => {
  try {
    const result = await auditService.queryAuditLogs(req.query);
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAuditLogs,
};
