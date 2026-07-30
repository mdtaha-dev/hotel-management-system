/**
 * models/Room.js
 * Purpose: Defines the Mongoose schema and model for hotel rooms.
 *          Stores room metadata, pricing, capacity, and availability.
 * Author: Developer
 * Date: 2026-07-29
 */

const mongoose = require('mongoose');

/**
 * RoomSchema - Schema definition for a hotel room.
 *
 * @property {String}  roomNumber    - Unique room identifier (e.g. "101").
 * @property {String}  roomType      - Category: Single, Double, Suite, Deluxe, Penthouse.
 * @property {String}  title         - Display-friendly room name.
 * @property {String}  description   - Detailed description of the room.
 * @property {Number}  pricePerNight - Cost per night in the base currency.
 * @property {Number}  capacity      - Maximum number of guests the room can accommodate.
 * @property {[String]} amenities    - Array of amenity strings (e.g. "WiFi", "AC").
 * @property {Boolean} isAvailable   - Whether the room is currently available for booking.
 * @property {String}  imageUrl      - Optional URL/path to a room image.
 * @property {Date}    createdAt     - Timestamp (auto-managed).
 */
const RoomSchema = new mongoose.Schema(
  {
    roomNumber: {
      type: String,
      required: [true, 'Room number is required'],
      unique: true,
      trim: true,
    },
    roomType: {
      type: String,
      required: [true, 'Room type is required'],
      enum: {
        values: ['Single', 'Double', 'Suite', 'Deluxe', 'Penthouse'],
        message: '{VALUE} is not a valid room type',
      },
    },
    title: {
      type: String,
      required: [true, 'Room title is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    pricePerNight: {
      type: Number,
      required: [true, 'Price per night is required'],
      min: [0, 'Price cannot be negative'],
    },
    capacity: {
      type: Number,
      required: [true, 'Room capacity is required'],
      min: [1, 'Capacity must be at least 1'],
    },
    amenities: {
      type: [String],
      default: [],
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    imageUrl: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

const Room = mongoose.model('Room', RoomSchema);

module.exports = Room;
