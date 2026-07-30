/**
 * config/db.js
 * Purpose: Establishes the MongoDB connection via Mongoose.
 *          Reads the MONGO_URI from environment variables.
 * Author: Developer
 * Date: 2026-07-29
 */

const mongoose = require('mongoose');

/**
 * connectDB - Connects to the MongoDB database.
 * Uses the MONGO_URI environment variable or falls back to a local URI.
 *
 * @returns {Promise<void>} Resolves when the connection is successful.
 * @throws {Error} Logs and exits the process on connection failure.
 */
const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/hotel_booking';

    const conn = await mongoose.connect(mongoURI);

    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Database connection error: ${error.message}`);

    // Exit the process with a failure code so the service manager can restart
    process.exit(1);
  }
};

module.exports = connectDB;
