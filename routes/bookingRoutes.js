/**
 * routes/bookingRoutes.js
 * Purpose: Defines booking-related routes for authenticated guest users.
 *          All routes in this file require the user to be logged in.
 * Author: Developer
 * Date: 2026-07-29
 */

const express = require('express');
const router = express.Router();
const {
  getBookingForm,
  postCreateBooking,
  getBookingConfirmation,
  getMyBookings,
  postCancelBooking,
} = require('../controllers/bookingController');
const { requireAuth } = require('../middleware/authMiddleware');

// All booking routes require authentication
router.use(requireAuth);

// GET /bookings/my-bookings - List all bookings for the current user
router.get('/my-bookings', getMyBookings);

// GET /bookings/new/:roomId - Display the booking form for a specific room
router.get('/new/:roomId', getBookingForm);

// POST /bookings/new/:roomId - Process a new booking submission
router.post('/new/:roomId', postCreateBooking);

// GET /bookings/confirmation/:id - Show booking confirmation with bill details
router.get('/confirmation/:id', getBookingConfirmation);

// POST /bookings/cancel/:id - Cancel a specific booking
router.post('/cancel/:id', postCancelBooking);

module.exports = router;
