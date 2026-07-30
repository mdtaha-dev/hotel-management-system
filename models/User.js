/**
 * models/User.js
 * Purpose: Defines the Mongoose schema and model for guest users.
 *          Handles password hashing via bcryptjs before persistence.
 * Author: Developer
 * Date: 2026-07-29
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

/**
 * UserSchema - Schema definition for guest user accounts.
 *
 * @property {String} name          - Full name of the guest (required, trimmed).
 * @property {String} email         - Unique email address used for login (required, lowercased).
 * @property {String} password      - Hashed password (required, minimum 6 characters).
 * @property {String} phone         - Contact phone number (optional).
 * @property {Date}   createdAt     - Timestamp of account creation (auto-managed).
 */
const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
    },
    phone: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt fields
  }
);

/**
 * Pre-save hook that hashes the password if it has been modified.
 * Uses bcryptjs with a salt round of 12 for secure hashing.
 *
 * @param {Function} next - Express next middleware function.
 * @returns {Promise<void>}
 */
UserSchema.pre('save', async function (next) {
  try {
    // Only re-hash the password if it was actually changed
    if (!this.isModified('password')) {
      return next();
    }

    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

/**
 * comparePassword - Instance method to check a plain-text password
 *                   against the stored bcrypt hash.
 *
 * @param {String} candidatePassword - The plain-text password to verify.
 * @returns {Promise<Boolean>} True if the password matches, false otherwise.
 */
UserSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('User', UserSchema);

module.exports = User;
