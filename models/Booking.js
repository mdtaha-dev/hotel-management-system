/**
 * models/Booking.js
 * Purpose: Defines the Mongoose schema and model for room bookings.
 *          Links a guest (User) to a Room with check-in/check-out dates,
 *          status tracking, and auto-calculated billing fields.
 * Author: Developer
 * Date: 2026-07-29
 */

const mongoose = require('mongoose');

/**
 * BookingSchema - Schema definition for a booking reservation.
 *
 * @property {ObjectId} user          - Reference to the guest User who made the booking.
 * @property {ObjectId} room          - Reference to the Room that was booked.
 * @property {Date}     checkInDate   - The scheduled check-in date.
 * @property {Date}     checkOutDate  - The scheduled check-out date.
 * @property {Number}   numberOfNights - Computed length of stay (checkOut - checkIn).
 * @property {Number}   totalAmount   - Total price before taxes (room price * nights).
 * @property {Number}   taxAmount     - Calculated tax (e.g. 10% of totalAmount).
 * @property {Number}   grandTotal    - Final bill (totalAmount + taxAmount).
 * @property {String}   status        - Booking lifecycle: pending, confirmed, checked-in, checked-out, cancelled.
 * @property {Date}     createdAt     - Timestamp (auto-managed).
 */
const BookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
    },
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      required: [true, 'Room reference is required'],
    },
    checkInDate: {
      type: Date,
      required: [true, 'Check-in date is required'],
    },
    checkOutDate: {
      type: Date,
      required: [true, 'Check-out date is required'],
    },
    numberOfNights: {
      type: Number,
      default: 0,
    },
    totalAmount: {
      type: Number,
      default: 0,
    },
    taxAmount: {
      type: Number,
      default: 0,
    },
    grandTotal: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: {
        values: ['pending', 'confirmed', 'checked-in', 'checked-out', 'cancelled'],
        message: '{VALUE} is not a valid booking status',
      },
      default: 'confirmed',
    },
  },
  {
    timestamps: true,
  }
);

const Booking = mongoose.model('Booking', BookingSchema);

module.exports = Booking;
