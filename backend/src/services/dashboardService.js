const { User } = require('../models/User');
const { Challan } = require('../models/Challan');
const { Payment } = require('../models/Payment');
const { AuditLog } = require('../models/AuditLog');
const { buildCitizenOwnershipFilter } = require('./challanService');

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const getLastNMonthsBuckets = (n = 6) => {
  const now = new Date();
  const buckets = [];
  for (let i = n - 1; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const year = d.getFullYear();
    const month = d.getMonth() + 1;
    buckets.push({
      key: `${year}-${String(month).padStart(2, '0')}`,
      label: `${MONTH_NAMES[month - 1]} ${year}`,
    });
  }
  return buckets;
};

const getCitizenDashboard = async (user) => {
  const ownershipFilter = buildCitizenOwnershipFilter(user);

  const [challanSummary, recentChallans, ownedChallans] = await Promise.all([
    Challan.aggregate([
      { $match: ownershipFilter },
      {
        $group: {
          _id: null,
          totalChallans: { $sum: 1 },
          pendingChallans: {
            $sum: { $cond: [{ $eq: ['$status', 'PENDING'] }, 1, 0] },
          },
          paidChallans: {
            $sum: { $cond: [{ $eq: ['$status', 'PAID'] }, 1, 0] },
          },
          disputedChallans: {
            $sum: { $cond: [{ $eq: ['$status', 'DISPUTED'] }, 1, 0] },
          },
          totalFineAmount: { $sum: '$fineAmount' },
          pendingFineAmount: {
            $sum: { $cond: [{ $ne: ['$status', 'PAID'] }, '$fineAmount', 0] },
          },
          paidFineAmount: {
            $sum: { $cond: [{ $eq: ['$status', 'PAID'] }, '$fineAmount', 0] },
          },
        },
      },
    ]),
    Challan.find(ownershipFilter)
      .populate('createdBy', 'name badgeNumber')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
    Challan.find(ownershipFilter).select('_id vehicleNumber status fineAmount').lean(),
  ]);

  const ownedChallanIds = ownedChallans.map((c) => c._id);

  const recentPayments = await Payment.find({
    $or: [{ citizenId: user._id }, { challanId: { $in: ownedChallanIds } }],
  })
    .populate('challanId', 'challanId vehicleNumber violationType')
    .sort({ transactionDate: -1 })
    .limit(5)
    .lean();

  const vehicleStats = (user.vehicleNumbers || []).map((vehicle) => {
    const matching = ownedChallans.filter((c) => c.vehicleNumber === vehicle);
    return {
      vehicleNumber: vehicle,
      totalChallans: matching.length,
      pendingChallans: matching.filter((c) => c.status !== 'PAID').length,
      pendingAmount: matching
        .filter((c) => c.status !== 'PAID')
        .reduce((acc, item) => acc + item.fineAmount, 0),
    };
  });

  const stats = challanSummary[0] || {
    totalChallans: 0,
    pendingChallans: 0,
    paidChallans: 0,
    disputedChallans: 0,
    totalFineAmount: 0,
    pendingFineAmount: 0,
    paidFineAmount: 0,
  };

  return {
    stats,
    recentChallans,
    recentPayments,
    vehicles: vehicleStats,
  };
};

const getPoliceDashboard = async (user) => {
  const [overallSummary, officerSummary, recentChallans] = await Promise.all([
    Challan.aggregate([
      {
        $group: {
          _id: null,
          totalChallans: { $sum: 1 },
          pendingChallans: {
            $sum: { $cond: [{ $eq: ['$status', 'PENDING'] }, 1, 0] },
          },
          paidChallans: {
            $sum: { $cond: [{ $eq: ['$status', 'PAID'] }, 1, 0] },
          },
          disputedChallans: {
            $sum: { $cond: [{ $eq: ['$status', 'DISPUTED'] }, 1, 0] },
          },
          totalFineIssued: { $sum: '$fineAmount' },
        },
      },
    ]),
    Challan.aggregate([
      { $match: { createdBy: user._id } },
      {
        $group: {
          _id: null,
          myTotalChallans: { $sum: 1 },
          myPendingChallans: {
            $sum: { $cond: [{ $eq: ['$status', 'PENDING'] }, 1, 0] },
          },
          myPaidChallans: {
            $sum: { $cond: [{ $eq: ['$status', 'PAID'] }, 1, 0] },
          },
        },
      },
    ]),
    Challan.find()
      .populate('createdBy', 'name badgeNumber')
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
  ]);

  const overall = overallSummary[0] || {
    totalChallans: 0,
    pendingChallans: 0,
    paidChallans: 0,
    disputedChallans: 0,
    totalFineIssued: 0,
  };

  const personal = officerSummary[0] || {
    myTotalChallans: 0,
    myPendingChallans: 0,
    myPaidChallans: 0,
  };

  return {
    stats: {
      ...overall,
      ...personal,
    },
    recentChallans,
  };
};

const getAdminDashboard = async () => {
  const monthBuckets = getLastNMonthsBuckets(6);
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  const [
    userCounts,
    challanTotals,
    paymentTotals,
    monthlyChallanAgg,
    monthlyPaymentAgg,
    violationDistAgg,
    recentAuditLogs,
  ] = await Promise.all([
    User.aggregate([
      {
        $group: {
          _id: '$role',
          count: { $sum: 1 },
          active: { $sum: { $cond: ['$isActive', 1, 0] } },
        },
      },
    ]),
    Challan.aggregate([
      {
        $group: {
          _id: null,
          totalChallans: { $sum: 1 },
          pendingChallans: {
            $sum: { $cond: [{ $eq: ['$status', 'PENDING'] }, 1, 0] },
          },
          paidChallans: {
            $sum: { $cond: [{ $eq: ['$status', 'PAID'] }, 1, 0] },
          },
          disputedChallans: {
            $sum: { $cond: [{ $eq: ['$status', 'DISPUTED'] }, 1, 0] },
          },
          totalFineAmount: { $sum: '$fineAmount' },
        },
      },
    ]),
    Payment.aggregate([
      { $match: { paymentStatus: 'SUCCESS' } },
      {
        $group: {
          _id: null,
          totalSimulatedRevenue: { $sum: '$amount' },
          totalTransactions: { $sum: 1 },
        },
      },
    ]),
    Challan.aggregate([
      { $match: { violationDate: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: '$violationDate' },
            month: { $month: '$violationDate' },
          },
          total: { $sum: 1 },
          pending: { $sum: { $cond: [{ $eq: ['$status', 'PENDING'] }, 1, 0] } },
          paid: { $sum: { $cond: [{ $eq: ['$status', 'PAID'] }, 1, 0] } },
          fineAmount: { $sum: '$fineAmount' },
        },
      },
    ]),
    Payment.aggregate([
      { $match: { paymentStatus: 'SUCCESS', transactionDate: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: '$transactionDate' },
            month: { $month: '$transactionDate' },
          },
          revenue: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
    ]),
    Challan.aggregate([
      {
        $group: {
          _id: '$violationType',
          count: { $sum: 1 },
          totalFine: { $sum: '$fineAmount' },
        },
      },
      { $sort: { count: -1 } },
    ]),
    AuditLog.find().sort({ timestamp: -1 }).limit(8).lean(),
  ]);

  const roleMap = userCounts.reduce((acc, item) => {
    acc[item._id] = item;
    return acc;
  }, {});

  const challanStats = challanTotals[0] || {
    totalChallans: 0,
    pendingChallans: 0,
    paidChallans: 0,
    disputedChallans: 0,
    totalFineAmount: 0,
  };

  const paymentStats = paymentTotals[0] || {
    totalSimulatedRevenue: 0,
    totalTransactions: 0,
  };

  const monthlyChallanMap = monthlyChallanAgg.reduce((acc, item) => {
    const key = `${item._id.year}-${String(item._id.month).padStart(2, '0')}`;
    acc[key] = item;
    return acc;
  }, {});

  const monthlyPaymentMap = monthlyPaymentAgg.reduce((acc, item) => {
    const key = `${item._id.year}-${String(item._id.month).padStart(2, '0')}`;
    acc[key] = item;
    return acc;
  }, {});

  const monthlyChallans = monthBuckets.map((bucket) => {
    const row = monthlyChallanMap[bucket.key];
    return {
      month: bucket.label,
      total: row ? row.total : 0,
      pending: row ? row.pending : 0,
      paid: row ? row.paid : 0,
    };
  });

  const monthlyPayments = monthBuckets.map((bucket) => {
    const row = monthlyPaymentMap[bucket.key];
    return {
      month: bucket.label,
      revenue: row ? row.revenue : 0,
      transactions: row ? row.count : 0,
    };
  });

  const violationDistribution = violationDistAgg.map((item) => ({
    name: item._id,
    count: item.count,
    totalFine: item.totalFine,
  }));

  const statusBreakdown = [
    { name: 'Pending', value: challanStats.pendingChallans, status: 'PENDING' },
    { name: 'Paid', value: challanStats.paidChallans, status: 'PAID' },
    { name: 'Disputed', value: challanStats.disputedChallans, status: 'DISPUTED' },
  ];

  return {
    stats: {
      totalCitizens: roleMap.CITIZEN?.count || 0,
      totalPoliceOfficers: roleMap.TRAFFIC_POLICE?.count || 0,
      totalAdmins: roleMap.ADMIN?.count || 0,
      totalChallans: challanStats.totalChallans,
      pendingChallans: challanStats.pendingChallans,
      paidChallans: challanStats.paidChallans,
      disputedChallans: challanStats.disputedChallans,
      totalSimulatedRevenue: paymentStats.totalSimulatedRevenue,
      totalTransactions: paymentStats.totalTransactions,
    },
    charts: {
      monthlyChallans,
      monthlyPayments,
      violationDistribution,
      statusBreakdown,
    },
    recentActivity: recentAuditLogs,
  };
};

module.exports = {
  getCitizenDashboard,
  getPoliceDashboard,
  getAdminDashboard,
};
