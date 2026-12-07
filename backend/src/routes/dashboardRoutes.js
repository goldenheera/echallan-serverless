const express = require('express');
const dashboardController = require('../controllers/dashboardController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(protect);

router.get('/citizen', authorizeRoles('CITIZEN'), dashboardController.getCitizenDashboard);
router.get(
  '/police',
  authorizeRoles('TRAFFIC_POLICE', 'ADMIN'),
  dashboardController.getPoliceDashboard
);
router.get('/admin', authorizeRoles('ADMIN'), dashboardController.getAdminDashboard);

module.exports = router;
