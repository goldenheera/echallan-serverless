require('dotenv').config();
const mongoose = require('mongoose');
const connectDatabase = require('../config/database');
const { User } = require('../models/User');
const { Challan } = require('../models/Challan');
const { Payment } = require('../models/Payment');
const { AuditLog } = require('../models/AuditLog');

/**
 * Fictional Demonstration Data Seeder
 * Populates 1 Admin, 2 Traffic Police Officers, 5 Citizens,
 * 18 Challans across 6 months, 9 Simulated Payments, and Audit Logs.
 * All accounts, vehicle numbers, and fine amounts are purely fictional demo data.
 */
const monthsAgo = (months, day = 12) => {
  const d = new Date();
  d.setMonth(d.getMonth() - months);
  d.setDate(day);
  d.setHours(10, 30, 0, 0);
  return d;
};

const seedDatabase = async () => {
  try {
    await connectDatabase(process.env.MONGO_URI);

    console.log('Clearing existing demo collections...');
    await Promise.all([
      AuditLog.deleteMany({}),
      Payment.deleteMany({}),
      Challan.deleteMany({}),
      User.deleteMany({}),
    ]);

    console.log('Creating fictional demo users...');
    const admin = await User.create({
      name: 'Rajeshwari Deshmukh',
      email: 'admin@echallan.gov.demo',
      mobile: '9800000001',
      password: 'Admin@123',
      role: 'ADMIN',
      badgeNumber: 'ADM-HQ-001',
      isActive: true,
    });

    const [officer1, officer2] = await User.create([
      {
        name: 'Inspector Vikramaditya Sharma',
        email: 'officer.sharma@echallan.gov.demo',
        mobile: '9800000101',
        password: 'Police@123',
        role: 'TRAFFIC_POLICE',
        badgeNumber: 'TP-NORTH-104',
        isActive: true,
      },
      {
        name: 'Sub-Inspector Meera Patel',
        email: 'officer.patel@echallan.gov.demo',
        mobile: '9800000102',
        password: 'Police@123',
        role: 'TRAFFIC_POLICE',
        badgeNumber: 'TP-SOUTH-218',
        isActive: true,
      },
    ]);

    const citizens = await User.create([
      {
        name: 'Rahul Verma',
        email: 'rahul.verma@citizen.demo',
        mobile: '9811112201',
        password: 'Citizen@123',
        role: 'CITIZEN',
        vehicleNumbers: ['DL01AB1234', 'DL03XY7788'],
        isActive: true,
      },
      {
        name: 'Priya Nair',
        email: 'priya.nair@citizen.demo',
        mobile: '9811112202',
        password: 'Citizen@123',
        role: 'CITIZEN',
        vehicleNumbers: ['MH12CD5678'],
        isActive: true,
      },
      {
        name: 'Amit Singh',
        email: 'amit.singh@citizen.demo',
        mobile: '9811112203',
        password: 'Citizen@123',
        role: 'CITIZEN',
        vehicleNumbers: ['KA05EF9012'],
        isActive: true,
      },
      {
        name: 'Sneha Kapoor',
        email: 'sneha.kapoor@citizen.demo',
        mobile: '9811112204',
        password: 'Citizen@123',
        role: 'CITIZEN',
        vehicleNumbers: ['UP16GH3456'],
        isActive: true,
      },
      {
        name: 'Vikram Rao',
        email: 'vikram.rao@citizen.demo',
        mobile: '9811112205',
        password: 'Citizen@123',
        role: 'CITIZEN',
        vehicleNumbers: ['TN09JK4321'],
        isActive: true,
      },
    ]);

    console.log('Creating 18 fictional sample challans...');
    const challanSeedData = [
      {
        challanId: 'CHLN-2026-100001',
        vehicleNumber: 'DL01AB1234',
        ownerName: 'Rahul Verma',
        citizenId: citizens[0]._id,
        createdBy: officer1._id,
        violationType: 'Overspeeding',
        description: 'Recorded 88 km/h in a 60 km/h urban arterial zone (Demo Data)',
        fineAmount: 1500,
        location: 'Ring Road Sector 14 Junction',
        violationDate: monthsAgo(5, 8),
        remarks: 'Captured via automated speed radar',
        status: 'PAID',
        paidAt: monthsAgo(5, 11),
      },
      {
        challanId: 'CHLN-2026-100002',
        vehicleNumber: 'MH12CD5678',
        ownerName: 'Priya Nair',
        citizenId: citizens[1]._id,
        createdBy: officer2._id,
        violationType: 'No Helmet',
        description: 'Two-wheeler rider observed without protective helmet (Demo Data)',
        fineAmount: 1000,
        location: 'MG Road Signal Crossing',
        violationDate: monthsAgo(5, 19),
        remarks: 'Routine checkpoint enforcement',
        status: 'PAID',
        paidAt: monthsAgo(5, 22),
      },
      {
        challanId: 'CHLN-2026-100003',
        vehicleNumber: 'KA05EF9012',
        ownerName: 'Amit Singh',
        citizenId: citizens[2]._id,
        createdBy: officer1._id,
        violationType: 'Red Light Violation',
        description: 'Crossed pedestrian stop line 3 seconds after red signal (Demo Data)',
        fineAmount: 2000,
        location: 'Central Secretariat Circle',
        violationDate: monthsAgo(4, 5),
        remarks: 'ANPR camera snapshot attached in local archive',
        status: 'PAID',
        paidAt: monthsAgo(4, 9),
      },
      {
        challanId: 'CHLN-2026-100004',
        vehicleNumber: 'UP16GH3456',
        ownerName: 'Sneha Kapoor',
        citizenId: citizens[3]._id,
        createdBy: officer2._id,
        violationType: 'Illegal Parking',
        description: 'Vehicle parked in designated emergency bus bay (Demo Data)',
        fineAmount: 500,
        location: 'Metro Station Gate 2',
        violationDate: monthsAgo(4, 16),
        remarks: 'Towing warning issued on spot',
        status: 'PAID',
        paidAt: monthsAgo(4, 18),
      },
      {
        challanId: 'CHLN-2026-100005',
        vehicleNumber: 'DL03XY7788',
        ownerName: 'Rahul Verma',
        citizenId: citizens[0]._id,
        createdBy: officer1._id,
        violationType: 'No Seat Belt',
        description: 'Driver observed without fastened seat belt during patrol (Demo Data)',
        fineAmount: 1000,
        location: 'Civic Center Flyover',
        violationDate: monthsAgo(3, 7),
        remarks: 'Warning and fine issued',
        status: 'PAID',
        paidAt: monthsAgo(3, 10),
      },
      {
        challanId: 'CHLN-2026-100006',
        vehicleNumber: 'TN09JK4321',
        ownerName: 'Vikram Rao',
        citizenId: citizens[4]._id,
        createdBy: officer2._id,
        violationType: 'Using Mobile While Driving',
        description: 'Operating handheld phone while driving in heavy traffic (Demo Data)',
        fineAmount: 2000,
        location: 'Airport Express Highway Exit',
        violationDate: monthsAgo(3, 21),
        remarks: 'Observed at signal halt',
        status: 'PAID',
        paidAt: monthsAgo(3, 25),
      },
      {
        challanId: 'CHLN-2026-100007',
        vehicleNumber: 'MH12CD5678',
        ownerName: 'Priya Nair',
        citizenId: citizens[1]._id,
        createdBy: officer1._id,
        violationType: 'Wrong Side Driving',
        description: 'Entered one-way service lane against traffic flow (Demo Data)',
        fineAmount: 2500,
        location: 'Tech Park Service Lane B',
        violationDate: monthsAgo(2, 4),
        remarks: 'High-risk lane infringement',
        status: 'PAID',
        paidAt: monthsAgo(2, 7),
      },
      {
        challanId: 'CHLN-2026-100008',
        vehicleNumber: 'KA05EF9012',
        ownerName: 'Amit Singh',
        citizenId: citizens[2]._id,
        createdBy: officer2._id,
        violationType: 'Driving Without License',
        description: 'Failed to produce valid driving license during verification (Demo Data)',
        fineAmount: 5000,
        location: 'Outer Ring Checkpost 4',
        violationDate: monthsAgo(2, 15),
        remarks: 'Digital verification unavailable at stop',
        status: 'PAID',
        paidAt: monthsAgo(2, 19),
      },
      {
        challanId: 'CHLN-2026-100009',
        vehicleNumber: 'DL01AB1234',
        ownerName: 'Rahul Verma',
        citizenId: citizens[0]._id,
        createdBy: officer2._id,
        violationType: 'Illegal Parking',
        description: 'Vehicle parked within 10 meters of pedestrian crosswalk (Demo Data)',
        fineAmount: 500,
        location: 'District Court Complex Gate',
        violationDate: monthsAgo(1, 6),
        remarks: 'Patrol enforcement record',
        status: 'PAID',
        paidAt: monthsAgo(1, 8),
      },
      {
        challanId: 'CHLN-2026-100010',
        vehicleNumber: 'DL01AB1234',
        ownerName: 'Rahul Verma',
        citizenId: citizens[0]._id,
        createdBy: officer1._id,
        violationType: 'Red Light Violation',
        description: 'Crossed stop line on red phase at smart intersection (Demo Data)',
        fineAmount: 2000,
        location: 'Parliament Avenue Crossing',
        violationDate: monthsAgo(1, 18),
        remarks: 'Awaiting citizen settlement',
        status: 'PENDING',
      },
      {
        challanId: 'CHLN-2026-100011',
        vehicleNumber: 'DL03XY7788',
        ownerName: 'Rahul Verma',
        citizenId: citizens[0]._id,
        createdBy: officer2._id,
        violationType: 'Overspeeding',
        description: 'Clocked 94 km/h on 70 km/h elevated expressway (Demo Data)',
        fineAmount: 1500,
        location: 'Elevated Corridor KM-12',
        violationDate: monthsAgo(0, 2),
        remarks: 'Radar automated challan',
        status: 'PENDING',
      },
      {
        challanId: 'CHLN-2026-100012',
        vehicleNumber: 'MH12CD5678',
        ownerName: 'Priya Nair',
        citizenId: citizens[1]._id,
        createdBy: officer1._id,
        violationType: 'Using Mobile While Driving',
        description: 'Observed holding mobile device near steering wheel (Demo Data)',
        fineAmount: 2000,
        location: 'City Plaza Intersection',
        violationDate: monthsAgo(0, 3),
        remarks: 'Citizen requested review of timestamp',
        status: 'DISPUTED',
      },
      {
        challanId: 'CHLN-2026-100013',
        vehicleNumber: 'KA05EF9012',
        ownerName: 'Amit Singh',
        citizenId: citizens[2]._id,
        createdBy: officer1._id,
        violationType: 'No Seat Belt',
        description: 'Front passenger and driver without seat belt (Demo Data)',
        fineAmount: 1000,
        location: 'National Highway Toll Plaza',
        violationDate: monthsAgo(0, 4),
        remarks: 'Pending online settlement',
        status: 'PENDING',
      },
      {
        challanId: 'CHLN-2026-100014',
        vehicleNumber: 'UP16GH3456',
        ownerName: 'Sneha Kapoor',
        citizenId: citizens[3]._id,
        createdBy: officer2._id,
        violationType: 'Overspeeding',
        description: 'Exceeded 50 km/h school zone limit during peak hours (Demo Data)',
        fineAmount: 1500,
        location: 'Public School Road Sector 9',
        violationDate: monthsAgo(1, 22),
        remarks: 'Speed camera capture',
        status: 'PENDING',
      },
      {
        challanId: 'CHLN-2026-100015',
        vehicleNumber: 'UP16GH3456',
        ownerName: 'Sneha Kapoor',
        citizenId: citizens[3]._id,
        createdBy: officer1._id,
        violationType: 'Wrong Side Driving',
        description: 'Drove 50m against one-way sign near market entrance (Demo Data)',
        fineAmount: 2500,
        location: 'Central Market One-Way',
        violationDate: monthsAgo(0, 5),
        remarks: 'Pending verification',
        status: 'DISPUTED',
      },
      {
        challanId: 'CHLN-2026-100016',
        vehicleNumber: 'TN09JK4321',
        ownerName: 'Vikram Rao',
        citizenId: citizens[4]._id,
        createdBy: officer1._id,
        violationType: 'No Helmet',
        description: 'Pillion rider without safety helmet (Demo Data)',
        fineAmount: 1000,
        location: 'University Circle',
        violationDate: monthsAgo(0, 6),
        remarks: 'Issued via mobile patrol terminal',
        status: 'PENDING',
      },
      {
        challanId: 'CHLN-2026-100017',
        vehicleNumber: 'TN09JK4321',
        ownerName: 'Vikram Rao',
        citizenId: citizens[4]._id,
        createdBy: officer2._id,
        violationType: 'Illegal Parking',
        description: 'Parked in no-stopping zone outside hospital emergency gate (Demo Data)',
        fineAmount: 500,
        location: 'General Hospital Main Road',
        violationDate: monthsAgo(1, 14),
        remarks: 'Immediate clearance ordered',
        status: 'PENDING',
      },
      {
        challanId: 'CHLN-2026-100018',
        vehicleNumber: 'GJ01ZZ9900',
        ownerName: 'Karan Mehta',
        citizenId: null,
        createdBy: officer1._id,
        violationType: 'Red Light Violation',
        description: 'Unregistered portal vehicle crossed red signal (Demo Data)',
        fineAmount: 2000,
        location: 'Station Road Signal 3',
        violationDate: monthsAgo(0, 1),
        remarks: 'Owner not yet registered on portal',
        status: 'PENDING',
      },
    ];

    const createdChallans = await Challan.insertMany(challanSeedData);

    console.log('Creating 9 simulated payment records...');
    const paymentMethods = ['UPI', 'CREDIT_CARD', 'DEBIT_CARD', 'NET_BANKING', 'SIMULATED_GATEWAY'];
    const paidChallans = createdChallans.filter((c) => c.status === 'PAID');

    const paymentSeedData = paidChallans.map((challan, idx) => ({
      transactionId: `TXN-2026000${idx + 1}-DEMO`,
      challanId: challan._id,
      challanNumber: challan.challanId,
      citizenId: challan.citizenId,
      amount: challan.fineAmount,
      paymentMethod: paymentMethods[idx % paymentMethods.length],
      paymentStatus: 'SUCCESS',
      transactionDate: challan.paidAt || new Date(),
    }));

    const createdPayments = await Payment.insertMany(paymentSeedData);

    console.log('Creating sample audit logs...');
    const auditSeedData = [
      {
        userId: admin._id,
        userName: admin.name,
        userRole: admin.role,
        action: 'LOGIN_SUCCESS',
        resource: 'AUTH',
        resourceId: admin._id.toString(),
        details: { email: admin.email, note: 'Initial admin verification' },
        ipAddress: '127.0.0.1',
        timestamp: monthsAgo(5, 1),
      },
      ...citizens.map((c, idx) => ({
        userId: c._id,
        userName: c.name,
        userRole: c.role,
        action: 'USER_REGISTERED',
        resource: 'AUTH',
        resourceId: c._id.toString(),
        details: { email: c.email, vehicleNumbers: c.vehicleNumbers },
        ipAddress: '127.0.0.1',
        timestamp: monthsAgo(5, idx + 2),
      })),
      ...createdChallans.slice(0, 10).map((ch) => ({
        userId: ch.createdBy,
        userName:
          ch.createdBy.toString() === officer1._id.toString()
            ? officer1.name
            : officer2.name,
        userRole: 'TRAFFIC_POLICE',
        action: 'CHALLAN_CREATED',
        resource: 'CHALLAN',
        resourceId: ch.challanId,
        details: {
          vehicleNumber: ch.vehicleNumber,
          violationType: ch.violationType,
          fineAmount: ch.fineAmount,
        },
        ipAddress: '127.0.0.1',
        timestamp: ch.violationDate,
      })),
      ...createdPayments.map((pay) => ({
        userId: pay.citizenId,
        userName:
          citizens.find((c) => c._id.toString() === pay.citizenId?.toString())?.name ||
          'Citizen User',
        userRole: 'CITIZEN',
        action: 'PAYMENT_SIMULATED',
        resource: 'PAYMENT',
        resourceId: pay.transactionId,
        details: {
          challanId: pay.challanNumber,
          amount: pay.amount,
          paymentMethod: pay.paymentMethod,
        },
        ipAddress: '127.0.0.1',
        timestamp: pay.transactionDate,
      })),
      {
        userId: citizens[1]._id,
        userName: citizens[1].name,
        userRole: 'CITIZEN',
        action: 'CHALLAN_STATUS_UPDATED',
        resource: 'CHALLAN',
        resourceId: 'CHLN-2026-100012',
        details: { previousStatus: 'PENDING', newStatus: 'DISPUTED' },
        ipAddress: '127.0.0.1',
        timestamp: monthsAgo(0, 4),
      },
    ];

    await AuditLog.insertMany(auditSeedData);

    console.log('\nSeed completed successfully!');
    console.log('-------------------------------------------');
    console.log('FICTIONAL DEMO CREDENTIALS:');
    console.log('Admin:          admin@echallan.gov.demo / Admin@123');
    console.log('Traffic Police: officer.sharma@echallan.gov.demo / Police@123');
    console.log('Traffic Police: officer.patel@echallan.gov.demo / Police@123');
    console.log('Citizen:        rahul.verma@citizen.demo / Citizen@123');
    console.log('Citizen:        priya.nair@citizen.demo / Citizen@123');
    console.log('-------------------------------------------');
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Database seeding failed:', error);
    await mongoose.connection.close();
    process.exit(1);
  }
};

seedDatabase();
