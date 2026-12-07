const mongoose = require('mongoose');

/**
 * Connect to MongoDB using Mongoose ODM.
 * Isolated in config/database.js so future AWS Lambda services
 * can swap or bypass Mongoose for DynamoDB clients cleanly.
 */
const connectDatabase = async (uri) => {
  const mongoUri = uri || process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/echallan_db';

  mongoose.set('strictQuery', true);

  const connection = await mongoose.connect(mongoUri, {
    autoIndex: true,
  });

  console.log(`MongoDB connected: ${connection.connection.host}/${connection.connection.name}`);
  return connection;
};

module.exports = connectDatabase;
