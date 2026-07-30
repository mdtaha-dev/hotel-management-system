/**
 * routes/adminRoutes.js
 * Purpose: Defines all admin panel routes including dashboard, room CRUD,
 *          booking management, guest management, and reports.
 *          All routes in this file require admin authentication.
 * Author: Developer
 * Date: 2026-07-29
 */

const express = require('express');
const router = express.Router();
const {
  getDashboard,
  getManageRooms,
  getAddRoomForm,
  postAddRoom,
  getEditRoomForm,
  postEditRoom,
  postDeleteRoom,
  getManageBookings,
  postUpdateBookingStatus,
  getManageGuests,
  getRevenueReport,
} = require('../controllers/adminController');
const { requireAdmin } = require('../middleware/authMiddleware');

// All admin routes require admin authentication
router.use(requireAdmin);

/*
 * Dashboard
 */

// GET /admin/dashboard - Display the admin dashboard with stats
router.get('/dashboard', getDashboard);

// Root admin redirect to dashboard
router.get('/', (req, res) => {
  res.redirect('/admin/dashboard');
});

/*
 * Room Management (CRUD)
 */

// GET /admin/rooms - List all rooms
router.get('/rooms', getManageRooms);

// GET /admin/rooms/add - Display the add room form
router.get('/rooms/add', getAddRoomForm);

// POST /admin/rooms/add - Process room creation
router.post('/rooms/add', postAddRoom);

// GET /admin/rooms/edit/:id - Display the edit room form
router.get('/rooms/edit/:id', getEditRoomForm);

// POST /admin/rooms/edit/:id - Process room update
router.post('/rooms/edit/:id', postEditRoom);

// POST /admin/rooms/delete/:id - Delete a room
router.post('/rooms/delete/:id', postDeleteRoom);

/*
 * Booking Management
 */

// GET /admin/bookings - List all bookings with optional status filter
router.get('/bookings', getManageBookings);

// POST /admin/bookings/update-status/:id - Update a booking's status
router.post('/bookings/update-status/:id', postUpdateBookingStatus);

/*
 * Guest Management
 */

// GET /admin/guests - List all registered guest users
router.get('/guests', getManageGuests);

/*
 * Reports
 */

// GET /admin/reports - Display the revenue report
router.get('/reports', getRevenueReport);

module.exports = router;
