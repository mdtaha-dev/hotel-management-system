/**
 * utils/seedData.js
 * Purpose: Seeds the database with sample rooms and an admin account.
 *          Run with: npm run seed (or: node utils/seedData.js)
 *          Connects to MongoDB, drops existing data, and inserts fresh records.
 * Author: Developer
 * Date: 2026-07-29
 */

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Room = require('../models/Room');
const Admin = require('../models/Admin');

/**
 * seedDatabase - Main seeding function that populates the database.
 * Connects to MongoDB, clears existing rooms and admins,
 * creates 10 sample rooms and 1 admin account.
 *
 * @returns {Promise<void>}
 */
const seedDatabase = async () => {
  try {
    const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/hotel_booking';

    await mongoose.connect(mongoURI);
    console.log('MongoDB connected for seeding...');

    /*
     * Clear existing data to avoid duplicate key errors.
     * This ensures a clean slate every time the seed script runs.
     */
    await Room.deleteMany({});
    await Admin.deleteMany({});
    console.log('Cleared existing rooms and admins.');

    /*
     * ---------------------------------------------------------------------------
     * Seed Rooms
     * ---------------------------------------------------------------------------
     * Create 10 rooms across different types, price points, and capacities.
     */
    const rooms = [
      {
        roomNumber: '101',
        roomType: 'Single',
        title: 'Cozy Single Room',
        description: 'A comfortable single room with a twin bed, perfect for solo travellers. Features a desk, wardrobe, and en-suite bathroom.',
        pricePerNight: 80,
        capacity: 1,
        amenities: ['WiFi', 'Air Conditioning', 'Desk', 'En-suite Bathroom'],
        isAvailable: true,
      },
      {
        roomNumber: '102',
        roomType: 'Single',
        title: 'Standard Single Room',
        description: 'Well-appointed single room with city views. Includes a comfortable bed, work area, and modern bathroom.',
        pricePerNight: 95,
        capacity: 1,
        amenities: ['WiFi', 'Air Conditioning', 'City View', 'Mini Fridge'],
        isAvailable: true,
      },
      {
        roomNumber: '201',
        roomType: 'Double',
        title: 'Classic Double Room',
        description: 'Spacious double room with a queen-sized bed. Ideal for couples or colleagues sharing.',
        pricePerNight: 130,
        capacity: 2,
        amenities: ['WiFi', 'Air Conditioning', 'TV', 'Mini Bar', 'En-suite Bathroom'],
        isAvailable: true,
      },
      {
        roomNumber: '202',
        roomType: 'Double',
        title: 'Garden View Double',
        description: 'Beautiful double room overlooking the hotel garden. Features a king-sized bed and a seating area.',
        pricePerNight: 150,
        capacity: 2,
        amenities: ['WiFi', 'Air Conditioning', 'TV', 'Garden View', 'Coffee Machine'],
        isAvailable: true,
      },
      {
        roomNumber: '301',
        roomType: 'Suite',
        title: 'Junior Suite',
        description: 'Elegant junior suite with a separate living area and bedroom. Includes premium amenities and a work desk.',
        pricePerNight: 220,
        capacity: 3,
        amenities: ['WiFi', 'Air Conditioning', 'TV', 'Living Area', 'Mini Bar', 'Bathtub'],
        isAvailable: true,
      },
      {
        roomNumber: '302',
        roomType: 'Suite',
        title: 'Executive Suite',
        description: 'Top-tier executive suite with panoramic views, a spacious lounge, and a dedicated dining area.',
        pricePerNight: 280,
        capacity: 3,
        amenities: ['WiFi', 'Air Conditioning', 'TV', 'Living Room', 'Dining Area', 'Jacuzzi'],
        isAvailable: true,
      },
      {
        roomNumber: '401',
        roomType: 'Deluxe',
        title: 'Deluxe King Room',
        description: 'Luxurious deluxe room with a king-sized bed, premium linens, and upscale decor. Includes a private balcony.',
        pricePerNight: 200,
        capacity: 2,
        amenities: ['WiFi', 'Air Conditioning', 'TV', 'Balcony', 'Rain Shower', 'Mini Bar'],
        isAvailable: true,
      },
      {
        roomNumber: '402',
        roomType: 'Deluxe',
        title: 'Deluxe Twin Room',
        description: 'Deluxe twin room with two double beds, ideal for families or friends. Features modern furnishings.',
        pricePerNight: 210,
        capacity: 4,
        amenities: ['WiFi', 'Air Conditioning', 'TV', 'Two Double Beds', 'Work Desk'],
        isAvailable: true,
      },
      {
        roomNumber: '501',
        roomType: 'Penthouse',
        title: 'Skyline Penthouse',
        description: 'Stunning penthouse on the top floor with 360-degree city views. Includes a private terrace, full kitchen, and butler service.',
        pricePerNight: 450,
        capacity: 4,
        amenities: ['WiFi', 'Air Conditioning', 'TV', 'Private Terrace', 'Full Kitchen', 'Butler Service', 'Jacuzzi'],
        isAvailable: true,
      },
      {
        roomNumber: '502',
        roomType: 'Penthouse',
        title: 'Presidential Penthouse',
        description: 'The ultimate luxury experience with a master bedroom, guest room, grand living area, and a rooftop hot tub.',
        pricePerNight: 600,
        capacity: 6,
        amenities: ['WiFi', 'Air Conditioning', 'TV', 'Rooftop Hot Tub', 'Guest Room', 'Living Room', 'Dining Room', 'Butler Service'],
        isAvailable: true,
      },
    ];

    await Room.insertMany(rooms);
    console.log(`Inserted ${rooms.length} sample rooms.`);

    /*
     * ---------------------------------------------------------------------------
     * Seed Admin Account
     * ---------------------------------------------------------------------------
     * Create a default admin account with a known password.
     * The password is hashed manually here (bypassing the pre-save hook
     * by using insertMany with a pre-hashed password).
     */
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash('admin123', salt);

    await Admin.create({
      name: 'System Administrator',
      email: 'admin@hotel.com',
      password: hashedPassword,
      role: 'admin',
    });

    console.log('Admin account created:');
    console.log('  Email: admin@hotel.com');
    console.log('  Password: admin123');
    console.log('');
    console.log('Database seeding completed successfully.');

    // Disconnect from the database
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error.message);
    process.exit(1);
  }
};

seedDatabase();
