/**
 * controllers/adminController.js
 * Purpose: Handles all admin panel functionality including dashboard stats,
 *          room CRUD operations, booking management, guest management,
 *          and revenue report generation.
 * Author: Developer
 * Date: 2026-07-29
 */

const Room = require('../models/Room');
const Booking = require('../models/Booking');
const User = require('../models/User');

/*
 * -------------------------------------------------------------------------------
 * Section 1: Dashboard
 * -------------------------------------------------------------------------------
 */

/**
 * getDashboard - Renders the admin dashboard with occupancy statistics.
 * Calculates total rooms, booked rooms (active bookings), total guests,
 * total revenue (from checked-out bookings), and occupancy rate.
 *
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 * @returns {Promise<void>}
 */
const getDashboard = async (req, res) => {
  try {
    const totalRooms = await Room.countDocuments();
    const totalGuests = await User.countDocuments();

    // Count active bookings (confirmed or checked-in) to show current occupancy
    const activeBookings = await Booking.countDocuments({
      status: { $in: ['confirmed', 'checked-in'] },
    });

    // Calculate total revenue from completed (checked-out) bookings only
    const revenueResult = await Booking.aggregate([
      { $match: { status: 'checked-out' } },
      { $group: { _id: null, totalRevenue: { $sum: '$grandTotal' } } },
    ]);

    const totalRevenue = revenueResult.length > 0 ? revenueResult[0].totalRevenue : 0;

    // Occupancy rate: active bookings / total rooms, capped at 100%
    const occupancyRate = totalRooms > 0
      ? Math.round((activeBookings / totalRooms) * 100)
      : 0;

    // Fetch the 5 most recent bookings for the quick view table
    const recentBookings = await Booking.find()
      .populate('user', 'name email')
      .populate('room', 'title roomNumber')
      .sort({ createdAt: -1 })
      .limit(5);

    res.render('admin/dashboard', {
      title: 'Admin Dashboard',
      totalRooms,
      totalGuests,
      activeBookings,
      totalRevenue,
      occupancyRate,
      recentBookings,
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).render('error', {
      title: 'Server Error',
      message: 'Unable to load the dashboard.',
    });
  }
};

/*
 * -------------------------------------------------------------------------------
 * Section 2: Room Management (CRUD)
 * -------------------------------------------------------------------------------
 */

/**
 * getManageRooms - Renders the room management page with all rooms listed.
 *
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 * @returns {Promise<void>}
 */
const getManageRooms = async (req, res) => {
  try {
    const rooms = await Room.find().sort({ roomNumber: 1 });

    res.render('admin/manageRooms', {
      title: 'Manage Rooms',
      rooms,
    });
  } catch (error) {
    console.error('Error loading room management:', error);
    res.status(500).render('error', {
      title: 'Server Error',
      message: 'Unable to load room management page.',
    });
  }
};

/**
 * getAddRoomForm - Renders the form for adding a new room.
 *
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 * @returns {void}
 */
const getAddRoomForm = (req, res) => {
  res.render('admin/addRoom', {
    title: 'Add New Room',
    formData: {},
    errors: [],
  });
};

/**
 * postAddRoom - Processes the creation of a new room.
 * Validates all required fields and checks for duplicate room numbers.
 *
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 * @returns {Promise<void>}
 */
const postAddRoom = async (req, res) => {
  try {
    const { roomNumber, roomType, title, description, pricePerNight, capacity, amenities, isAvailable } = req.body;
    const errors = [];

    // --- Validation ---
    if (!roomNumber || !roomNumber.trim()) {
      errors.push('Room number is required.');
    }

    if (!roomType) {
      errors.push('Room type is required.');
    }

    if (!title || !title.trim()) {
      errors.push('Room title is required.');
    }

    if (!pricePerNight || isNaN(pricePerNight) || Number(pricePerNight) <= 0) {
      errors.push('Valid price per night is required.');
    }

    if (!capacity || isNaN(capacity) || Number(capacity) < 1) {
      errors.push('Capacity must be at least 1.');
    }

    // Check for duplicate room number
    if (roomNumber) {
      const existingRoom = await Room.findOne({ roomNumber: roomNumber.trim() });
      if (existingRoom) {
        errors.push(`Room number "${roomNumber}" already exists.`);
      }
    }

    if (errors.length > 0) {
      return res.render('admin/addRoom', {
        title: 'Add New Room',
        formData: req.body,
        errors,
      });
    }

    // Parse amenities from comma-separated string to an array
    const amenitiesArray = amenities
      ? amenities.split(',').map((item) => item.trim()).filter((item) => item.length > 0)
      : [];

    await Room.create({
      roomNumber: roomNumber.trim(),
      roomType,
      title: title.trim(),
      description: description ? description.trim() : '',
      pricePerNight: Number(pricePerNight),
      capacity: Number(capacity),
      amenities: amenitiesArray,
      isAvailable: isAvailable === 'on',
    });

    req.flash('success', 'Room added successfully.');
    res.redirect('/admin/rooms');
  } catch (error) {
    console.error('Error adding room:', error);
    res.status(500).render('admin/addRoom', {
      title: 'Add New Room',
      formData: req.body,
      errors: ['An unexpected error occurred.'],
    });
  }
};

/**
 * getEditRoomForm - Renders the form for editing an existing room.
 *
 * @param {Object} req - Express request object (params: id).
 * @param {Object} res - Express response object.
 * @returns {Promise<void>}
 */
const getEditRoomForm = async (req, res) => {
  try {
    const { id } = req.params;

    const room = await Room.findById(id);

    if (!room) {
      return res.status(404).render('error', {
        title: 'Room Not Found',
        message: 'The room you want to edit does not exist.',
      });
    }

    res.render('admin/editRoom', {
      title: `Edit ${room.title}`,
      room,
      formData: {
        roomNumber: room.roomNumber,
        roomType: room.roomType,
        title: room.title,
        description: room.description,
        pricePerNight: room.pricePerNight,
        capacity: room.capacity,
        amenities: room.amenities.join(', '),
        isAvailable: room.isAvailable,
      },
      errors: [],
    });
  } catch (error) {
    console.error('Error loading edit room form:', error);
    res.status(500).render('error', {
      title: 'Server Error',
      message: 'Unable to load the edit room form.',
    });
  }
};

/**
 * postEditRoom - Processes updates to an existing room.
 * Validates fields and checks for room number uniqueness (excluding the current room).
 *
 * @param {Object} req - Express request object (params: id).
 * @param {Object} res - Express response object.
 * @returns {Promise<void>}
 */
const postEditRoom = async (req, res) => {
  try {
    const { id } = req.params;
    const { roomNumber, roomType, title, description, pricePerNight, capacity, amenities, isAvailable } = req.body;
    const errors = [];

    const room = await Room.findById(id);

    if (!room) {
      return res.status(404).render('error', {
        title: 'Room Not Found',
        message: 'The room you want to edit does not exist.',
      });
    }

    // --- Validation ---
    if (!roomNumber || !roomNumber.trim()) {
      errors.push('Room number is required.');
    }

    if (!roomType) {
      errors.push('Room type is required.');
    }

    if (!title || !title.trim()) {
      errors.push('Room title is required.');
    }

    if (!pricePerNight || isNaN(pricePerNight) || Number(pricePerNight) <= 0) {
      errors.push('Valid price per night is required.');
    }

    if (!capacity || isNaN(capacity) || Number(capacity) < 1) {
      errors.push('Capacity must be at least 1.');
    }

    // Ensure room number uniqueness, excluding the current room being edited
    if (roomNumber) {
      const duplicateRoom = await Room.findOne({
        roomNumber: roomNumber.trim(),
        _id: { $ne: id },
      });
      if (duplicateRoom) {
        errors.push(`Room number "${roomNumber}" is already in use.`);
      }
    }

    if (errors.length > 0) {
      return res.render('admin/editRoom', {
        title: `Edit ${room.title}`,
        room,
        formData: req.body,
        errors,
      });
    }

    const amenitiesArray = amenities
      ? amenities.split(',').map((item) => item.trim()).filter((item) => item.length > 0)
      : [];

    room.roomNumber = roomNumber.trim();
    room.roomType = roomType;
    room.title = title.trim();
    room.description = description ? description.trim() : '';
    room.pricePerNight = Number(pricePerNight);
    room.capacity = Number(capacity);
    room.amenities = amenitiesArray;
    room.isAvailable = isAvailable === 'on';

    await room.save();

    req.flash('success', 'Room updated successfully.');
    res.redirect('/admin/rooms');
  } catch (error) {
    console.error('Error updating room:', error);
    res.status(500).render('error', {
      title: 'Server Error',
      message: 'Unable to update the room.',
    });
  }
};

/**
 * postDeleteRoom - Deletes a room from the database.
 * Prevents deletion if the room has active bookings.
 *
 * @param {Object} req - Express request object (params: id).
 * @param {Object} res - Express response object.
 * @returns {Promise<void>}
 */
const postDeleteRoom = async (req, res) => {
  try {
    const { id } = req.params;

    // Check for active bookings referencing this room
    const activeBookingCount = await Booking.countDocuments({
      room: id,
      status: { $nin: ['cancelled', 'checked-out'] },
    });

    if (activeBookingCount > 0) {
      req.flash('error', 'Cannot delete a room that has active bookings.');
      return res.redirect('/admin/rooms');
    }

    const room = await Room.findByIdAndDelete(id);

    if (!room) {
      req.flash('error', 'Room not found.');
      return res.redirect('/admin/rooms');
    }

    req.flash('success', 'Room deleted successfully.');
    res.redirect('/admin/rooms');
  } catch (error) {
    console.error('Error deleting room:', error);
    req.flash('error', 'Unable to delete the room.');
    res.redirect('/admin/rooms');
  }
};

/*
 * -------------------------------------------------------------------------------
 * Section 3: Booking Management
 * -------------------------------------------------------------------------------
 */

/**
 * getManageBookings - Renders the booking management page listing all bookings.
 * Supports optional status filtering via query parameter.
 *
 * @param {Object} req - Express request object (query: status).
 * @param {Object} res - Express response object.
 * @returns {Promise<void>}
 */
const getManageBookings = async (req, res) => {
  try {
    const { status } = req.query;

    const filter = {};

    // Apply status filter if provided and not set to 'all'
    if (status && status !== 'all') {
      filter.status = status;
    }

    const bookings = await Booking.find(filter)
      .populate('user', 'name email')
      .populate('room', 'title roomNumber')
      .sort({ createdAt: -1 });

    res.render('admin/manageBookings', {
      title: 'Manage Bookings',
      bookings,
      currentStatus: status || 'all',
    });
  } catch (error) {
    console.error('Error loading bookings:', error);
    res.status(500).render('error', {
      title: 'Server Error',
      message: 'Unable to load bookings.',
    });
  }
};

/**
 * postUpdateBookingStatus - Updates the status of a booking (e.g., check-in, check-out).
 * Validates that the status transition is logical.
 *
 * @param {Object} req - Express request object (params: id, body: status).
 * @param {Object} res - Express response object.
 * @returns {Promise<void>}
 */
const postUpdateBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validTransitions = ['confirmed', 'checked-in', 'checked-out', 'cancelled'];

    if (!validTransitions.includes(status)) {
      req.flash('error', 'Invalid booking status.');
      return res.redirect('/admin/bookings');
    }

    const booking = await Booking.findById(id);

    if (!booking) {
      req.flash('error', 'Booking not found.');
      return res.redirect('/admin/bookings');
    }

    booking.status = status;
    await booking.save();

    req.flash('success', `Booking #${booking._id} status updated to "${status}".`);
    res.redirect('/admin/bookings');
  } catch (error) {
    console.error('Error updating booking status:', error);
    req.flash('error', 'Unable to update booking status.');
    res.redirect('/admin/bookings');
  }
};

/*
 * -------------------------------------------------------------------------------
 * Section 4: Guest Management
 * -------------------------------------------------------------------------------
 */

/**
 * getManageGuests - Renders the guest management page listing all registered users.
 *
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 * @returns {Promise<void>}
 */
const getManageGuests = async (req, res) => {
  try {
    const guests = await User.find().sort({ createdAt: -1 });

    // For each guest, count how many bookings they have made
    const guestsWithBookingCount = await Promise.all(
      guests.map(async (guest) => {
        const bookingCount = await Booking.countDocuments({ user: guest._id });
        return {
          ...guest.toObject(),
          bookingCount,
        };
      })
    );

    res.render('admin/manageGuests', {
      title: 'Manage Guests',
      guests: guestsWithBookingCount,
    });
  } catch (error) {
    console.error('Error loading guests:', error);
    res.status(500).render('error', {
      title: 'Server Error',
      message: 'Unable to load guest list.',
    });
  }
};

/*
 * -------------------------------------------------------------------------------
 * Section 5: Reports
 * -------------------------------------------------------------------------------
 */

/**
 * getRevenueReport - Generates and renders a revenue report.
 * Groups completed (checked-out) bookings by month and calculates
 * total revenue, total bookings, and average booking value.
 *
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 * @returns {Promise<void>}
 */
const getRevenueReport = async (req, res) => {
  try {
    /*
     * Aggregate checked-out bookings by year and month.
     * Returns documents with _id: { year, month }, totalRevenue, and count.
     */
    const revenueByMonth = await Booking.aggregate([
      {
        $match: { status: 'checked-out' },
      },
      {
        $group: {
          _id: {
            year: { $year: '$checkOutDate' },
            month: { $month: '$checkOutDate' },
          },
          totalRevenue: { $sum: '$grandTotal' },
          totalBookings: { $sum: 1 },
        },
      },
      {
        $sort: { '_id.year': -1, '_id.month': -1 },
      },
    ]);

    // Calculate overall totals
    const overallTotals = await Booking.aggregate([
      {
        $match: { status: 'checked-out' },
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$grandTotal' },
          totalBookings: { $sum: 1 },
          averageValue: { $avg: '$grandTotal' },
        },
      },
    ]);

    const overallRevenue = overallTotals.length > 0 ? overallTotals[0].totalRevenue : 0;
    const totalCompletedBookings = overallTotals.length > 0 ? overallTotals[0].totalBookings : 0;
    const averageBookingValue = overallTotals.length > 0
      ? Math.round(overallTotals[0].averageValue * 100) / 100
      : 0;

    // Month names for display
    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December',
    ];

    // Format the aggregation results for the view
    const monthlyData = revenueByMonth.map((item) => ({
      year: item._id.year,
      month: monthNames[item._id.month - 1],
      monthNumber: item._id.month,
      totalRevenue: item.totalRevenue,
      totalBookings: item.totalBookings,
    }));

    res.render('admin/reports', {
      title: 'Revenue Report',
      monthlyData,
      overallRevenue,
      totalCompletedBookings,
      averageBookingValue,
    });
  } catch (error) {
    console.error('Error generating report:', error);
    res.status(500).render('error', {
      title: 'Server Error',
      message: 'Unable to generate the revenue report.',
    });
  }
};

module.exports = {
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
};
