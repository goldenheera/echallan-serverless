const express = require('express');
const auditController = require('../controllers/auditController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(protect, authorizeRoles('ADMIN'));
router.get('/', auditController.getAuditLogs);

module.exports = router;
