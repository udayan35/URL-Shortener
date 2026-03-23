const mongoose = require('mongoose');
const logger = require('../utils/logger');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });
    logger.info(`✅ MongoDB connected: ${conn.connection.host}`);
    return conn;
  } catch (err) {
    logger.error('❌ MongoDB connection error:', err.message);
    throw err;
  }
};

// Graceful disconnect
process.on('SIGINT', async () => {
  await mongoose.connection.close();
  logger.info('MongoDB connection closed via app termination');
  process.exit(0);
});

module.exports = connectDB;
