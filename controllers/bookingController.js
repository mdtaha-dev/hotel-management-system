/**
 * controllers/bookingController.js
 * Purpose: Handles all booking-related operations for guest users.
 *          Includes booking creation, viewing bookings, cancellation,
 *          billing calculation, and availability conflict detection.
 * Author: Developer
 * Date: 2026-07-29
 */

const Booking = require('../models/Booking');
const Room = require('../models/Room');

/*
 * -------------------------------------------------------------------------------
 * Section 1: Booking Creation Flow
 * -------------------------------------------------------------------------------
 */

/**
 * getBookingForm - Renders the booking form for a specific room.
 * Pre-fills the check-in and check-out dates if provided via query params.
 *
 * @param {Object} req - Express request object (params: roomId, query: checkIn, checkOut).
 * @param {Object} res - Express response object.
 * @returns {Promise<void>}
 */
const getBookingForm = async (req, res) => {
  try {
    const { roomId } = req.params;

    const room = await Room.findById(roomId);

    if (!room) {
      return res.status(404).render('error', {
        title: 'Room Not Found',
        message: 'The room you are trying to book does not exist.',
      });
    }

    res.render('bookingForm', {
      title: `Book ${room.title}`,
      room,
      formData: {
        checkInDate: req.query.checkIn || '',
        checkOutDate: req.query.checkOut || '',
      },
      errors: [],
      calculatedBill: null,
    });
  } catch (error) {
    console.error('Error loading booking form:', error);
    res.status(500).render('error', {
      title: 'Server Error',
      message: 'Unable to load the booking form.',
    });
  }
};

/**
 * postCreateBooking - Processes the booking submission.
 * Validates dates, checks room availability (no overlapping bookings),
 * calculates the bill, and saves the booking to the database.
 *
 * @param {Object} req - Express request object (params: roomId, body: checkInDate, checkOutDate).
 * @param {Object} res - Express response object.
 * @returns {Promise<void>}
 */
const postCreateBooking = async (req, res) => {
  try {
    const { roomId } = req.params;
    const { checkInDate, checkOutDate } = req.body;
    const errors = [];

    const room = await Room.findById(roomId);

    if (!room) {
      return res.status(404).render('error', {
        title: 'Room Not Found',
        message: 'The room you are trying to book does not exist.',
      });
    }

    // --- Date validation ---

    if (!checkInDate) {
      errors.push('Check-in date is required.');
    }

    if (!checkOutDate) {
      errors.push('Check-out date is required.');
    }

    // Parse dates for comparison
    const parsedCheckIn = new Date(checkInDate);
    const parsedCheckOut = new Date(checkOutDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Check-in must not be in the past
    if (checkInDate && parsedCheckIn < today) {
      errors.push('Check-in date cannot be in the past.');
    }

    // Check-out must be after check-in
    if (checkInDate && checkOutDate && parsedCheckOut <= parsedCheckIn) {
      errors.push('Check-out date must be after check-in date.');
    }

    if (errors.length > 0) {
      return res.render('bookingForm', {
        title: `Book ${room.title}`,
        room,
        formData: { checkInDate, checkOutDate },
        errors,
        calculatedBill: null,
      });
    }

    /*
     * --- Availability conflict check ---
     * Look for any existing booking for this room that has an overlapping
     * date range and is not cancelled or checked-out.
     */
    const conflictingBooking = await Booking.findOne({
      room: roomId,
      status: { $nin: ['cancelled', 'checked-out'] },
      /*
       * Overlap condition: existing.checkInDate < requestedCheckOut
       * AND existing.checkOutDate > requestedCheckIn.
       * This detects any overlap, including partial overlaps.
       */
      checkInDate: { $lt: parsedCheckOut },
      checkOutDate: { $gt: parsedCheckIn },
    });

    if (conflictingBooking) {
      errors.push('This room is already booked for the selected dates. Please choose different dates.');
      return res.render('bookingForm', {
        title: `Book ${room.title}`,
        room,
        formData: { checkInDate, checkOutDate },
        errors,
        calculatedBill: null,
      });
    }

    /*
     * --- Bill calculation ---
     * Calculate the number of nights, base total, tax (10%), and grand total.
     */
    const numberOfNights = Math.ceil((parsedCheckOut - parsedCheckIn) / (1000 * 60 * 60 * 24));
    const totalAmount = numberOfNights * room.pricePerNight;
    const taxRate = 0.10; // 10% tax
    const taxAmount = Math.round(totalAmount * taxRate * 100) / 100;
    const grandTotal = totalAmount + taxAmount;

    // Create the booking record
    const booking = await Booking.create({
      user: req.session.user.id,
      room: roomId,
      checkInDate: parsedCheckIn,
      checkOutDate: parsedCheckOut,
      numberOfNights,
      totalAmount,
      taxAmount,
      grandTotal,
      status: 'confirmed',
    });

    // Populate the room and user fields for the confirmation view
    const populatedBooking = await Booking.findById(booking._id)
      .populate('room')
      .populate('user', 'name email');

    req.flash('success', 'Your booking has been confirmed!');
    res.redirect(`/bookings/confirmation/${booking._id}`);
  } catch (error) {
    console.error('Error creating booking:', error);
    res.status(500).render('error', {
      title: 'Server Error',
      message: 'Unable to complete the booking. Please try again.',
    });
  }
};

/*
 * -------------------------------------------------------------------------------
 * Section 2: Booking Viewing and Management
 * -------------------------------------------------------------------------------
 */

/**
 * getBookingConfirmation - Renders the confirmation page for a specific booking.
 * Ensures that only the owner of the booking can view it.
 *
 * @param {Object} req - Express request object (params: id).
 * @param {Object} res - Express response object.
 * @returns {Promise<void>}
 */
const getBookingConfirmation = async (req, res) => {
  try {
    const { id } = req.params;

    const booking = await Booking.findById(id)
      .populate('room')
      .populate('user', 'name email');

    if (!booking) {
      return res.status(404).render('error', {
        title: 'Booking Not Found',
        message: 'The booking you are looking for does not exist.',
      });
    }

    // Ensure the logged-in user owns this booking
    if (booking.user._id.toString() !== req.session.user.id) {
      return res.status(403).render('error', {
        title: 'Access Denied',
        message: 'You do not have permission to view this booking.',
      });
    }

    res.render('bookingConfirmation', {
      title: 'Booking Confirmation',
      booking,
    });
  } catch (error) {
    console.error('Error loading booking confirmation:', error);
    res.status(500).render('error', {
      title: 'Server Error',
      message: 'Unable to load the booking confirmation.',
    });
  }
};

/**
 * getMyBookings - Renders a list of all bookings for the currently logged-in user.
 * Orders bookings with the most recent first.
 *
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 * @returns {Promise<void>}
 */
const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.session.user.id })
      .populate('room')
      .sort({ createdAt: -1 });

    res.render('myBookings', {
      title: 'My Bookings',
      bookings,
    });
  } catch (error) {
    console.error('Error fetching user bookings:', error);
    res.status(500).render('error', {
      title: 'Server Error',
      message: 'Unable to load your bookings.',
    });
  }
};

/**
 * postCancelBooking - Cancels a booking by setting its status to 'cancelled'.
 * Only the booking owner can cancel their own booking.
 *
 * @param {Object} req - Express request object (params: id).
 * @param {Object} res - Express response object.
 * @returns {Promise<void>}
 */
const postCancelBooking = async (req, res) => {
  try {
    const { id } = req.params;

    const booking = await Booking.findById(id);

    if (!booking) {
      req.flash('error', 'Booking not found.');
      return res.redirect('/bookings/my-bookings');
    }

    // Verify that the booking belongs to the current user
    if (booking.user.toString() !== req.session.user.id) {
      req.flash('error', 'You can only cancel your own bookings.');
      return res.redirect('/bookings/my-bookings');
    }

    // Prevent cancelling a booking that is already checked-in or checked-out
    if (booking.status === 'checked-in' || booking.status === 'checked-out') {
      req.flash('error', 'Cannot cancel a booking that has already been checked in.');
      return res.redirect('/bookings/my-bookings');
    }

    // Prevent double cancellation
    if (booking.status === 'cancelled') {
      req.flash('error', 'This booking has already been cancelled.');
      return res.redirect('/bookings/my-bookings');
    }

    booking.status = 'cancelled';
    await booking.save();

    req.flash('success', 'Your booking has been cancelled successfully.');
    res.redirect('/bookings/my-bookings');
  } catch (error) {
    console.error('Error cancelling booking:', error);
    req.flash('error', 'Unable to cancel the booking. Please try again.');
    res.redirect('/bookings/my-bookings');
  }
};

module.exports = {
  getBookingForm,
  postCreateBooking,
  getBookingConfirmation,
  getMyBookings,
  postCancelBooking,
};
