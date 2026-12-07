const crypto = require('crypto');

/**
 * Predefined traffic violation catalog with sample demonstration fine amounts.
 * Clearly labeled as fictional/demonstration figures rather than official statutory rates.
 */
const VIOLATION_CATALOG = [
  {
    type: 'Overspeeding',
    defaultFine: 1500,
    description: 'Exceeding posted speed limit in regulated traffic zone (Demo Rate)',
  },
  {
    type: 'No Helmet',
    defaultFine: 1000,
    description: 'Riding two-wheeler without ISI-certified protective headgear (Demo Rate)',
  },
  {
    type: 'No Seat Belt',
    defaultFine: 1000,
    description: 'Driving or occupying front seat without fastened safety belt (Demo Rate)',
  },
  {
    type: 'Red Light Violation',
    defaultFine: 2000,
    description: 'Crossing stop line after traffic signal turned red (Demo Rate)',
  },
  {
    type: 'Driving Without License',
    defaultFine: 5000,
    description: 'Operating a motor vehicle without a valid driving license (Demo Rate)',
  },
  {
    type: 'Illegal Parking',
    defaultFine: 500,
    description: 'Parking vehicle in a designated no-parking or obstruction zone (Demo Rate)',
  },
  {
    type: 'Wrong Side Driving',
    defaultFine: 2500,
    description: 'Driving against authorized one-way or opposing lane traffic flow (Demo Rate)',
  },
  {
    type: 'Using Mobile While Driving',
    defaultFine: 2000,
    description: 'Using handheld communication device while operating vehicle (Demo Rate)',
  },
];

const VIOLATION_TYPES = VIOLATION_CATALOG.map((item) => item.type);

const normalizeVehicleNumber = (vehicleNumber) => {
  if (!vehicleNumber || typeof vehicleNumber !== 'string') return '';
  return vehicleNumber.trim().toUpperCase().replace(/[\s-]+/g, '');
};

const generateChallanId = () => {
  const year = new Date().getFullYear();
  const randomDigits = crypto.randomInt(100000, 999999);
  const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `CHLN-${year}-${randomDigits}${suffix}`;
};

const generateTransactionId = () => {
  const now = new Date();
  const datePart = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
    now.getDate()
  ).padStart(2, '0')}`;
  const randomPart = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `TXN-${datePart}-${randomPart}`;
};

module.exports = {
  VIOLATION_CATALOG,
  VIOLATION_TYPES,
  normalizeVehicleNumber,
  generateChallanId,
  generateTransactionId,
};
