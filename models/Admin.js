/**
 * models/Admin.js
 * Purpose: Defines the Mongoose schema and model for admin accounts.
 *          Separate from the User model to enforce role-based access;
 *          uses bcryptjs for password hashing.
 * Author: Developer
 * Date: 2026-07-29
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

/**
 * AdminSchema - Schema definition for administrator accounts.
 *
 * @property {String} name          - Full name of the administrator.
 * @property {String} email         - Unique email used for admin login.
 * @property {String} password      - Hashed password (minimum 6 characters).
 * @property {String} role          - Fixed to "admin" to distinguish from guest Users.
 * @property {Date}   createdAt     - Timestamp (auto-managed).
 */
const AdminSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Admin name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Admin email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
    },
    role: {
      type: String,
      default: 'admin',
      enum: ['admin'],
    },
  },
  {
    timestamps: true,
  }
);

/**
 * Pre-save hook that hashes the admin password before storing it.
 * Only hashes if the password field has been modified.
 *
 * @param {Function} next - Mongoose middleware next function.
 * @returns {Promise<void>}
 */
AdminSchema.pre('save', async function (next) {
  try {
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
 * comparePassword - Instance method for verifying an admin's password.
 *
 * @param {String} candidatePassword - The plain-text password attempt.
 * @returns {Promise<Boolean>} True if the password matches the stored hash.
 */
AdminSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

const Admin = mongoose.model('Admin', AdminSchema);

module.exports = Admin;
