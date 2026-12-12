const mongoose = require('mongoose');
const logger = require('../utils/logger');

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri || !uri.trim()) {
    throw new Error('MONGODB_URI is not set. Create backend/.env from backend/.env.example and configure a MongoDB connection string.');
  }

  try {
    const conn = await mongoose.connect(uri, {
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
