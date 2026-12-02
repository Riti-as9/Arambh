const mongoose = require('mongoose');

/**
 * Connect to MongoDB.
 * Reads the connection string from MONGODB_URI (preferred)
 * with MONGO_URI as a fallback for backward compatibility.
 */
const connectDB = async () => {
  const uri = process.env.MONGODB_URI || process.env.MONGO_URI;

  if (!uri) {
    console.error(
      'MongoDB Connection Error: No connection string found. ' +
      'Set the MONGODB_URI environment variable.'
    );
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 30000,
    });
    console.log(`MongoDB connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    // Exit so the server never runs silently without a database.
    process.exit(1);
  }
};

module.exports = connectDB;
