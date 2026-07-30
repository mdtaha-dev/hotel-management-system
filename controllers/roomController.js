/**
 * controllers/roomController.js
 * Purpose: Handles room browsing, filtering, and detail view logic.
 *          Provides the public-facing room catalogue for guests.
 * Author: Developer
 * Date: 2026-07-29
 */

const Room = require('../models/Room');
const Booking = require('../models/Booking');

/**
 * getRooms - Renders the rooms listing page with optional filters.
 * Supports filtering by room type, price range, and availability date range.
 * If check-in and check-out dates are provided, rooms that have overlapping
 * bookings are excluded from the results.
 *
 * @param {Object} req - Express request object (query params: type, minPrice, maxPrice, checkIn, checkOut).
 * @param {Object} res - Express response object.
 * @returns {Promise<void>}
 */
const getRooms = async (req, res) => {
  try {
    const { type, minPrice, maxPrice, checkIn, checkOut } = req.query;

    // Build the base filter object dynamically
    const filter = { isAvailable: true };

    // Filter by room type if specified
    if (type && type !== 'all') {
      filter.roomType = type;
    }

    // Filter by minimum price per night
    if (minPrice) {
      filter.pricePerNight = { ...filter.pricePerNight, $gte: Number(minPrice) };
    }

    // Filter by maximum price per night
    if (maxPrice) {
      filter.pricePerNight = { ...filter.pricePerNight, $lte: Number(maxPrice) };
    }

    let rooms = await Room.find(filter).sort({ pricePerNight: 1 });

    /*
     * If check-in and check-out dates are provided, exclude rooms that have
     * conflicting bookings. A conflict occurs when an existing booking's
     * date range overlaps with the requested range.
     */
    if (checkIn && checkOut) {
      const requestedCheckIn = new Date(checkIn);
      const requestedCheckOut = new Date(checkOut);

      // Find all bookings that overlap with the requested date range
      const conflictingBookings = await Booking.find({
        status: { $nin: ['cancelled', 'checked-out'] },
        /*
         * Overlap condition: existing booking's checkIn < requested checkOut
         * AND existing booking's checkOut > requested checkIn.
         * This captures any partial or full overlap.
         */
        checkInDate: { $lt: requestedCheckOut },
        checkOutDate: { $gt: requestedCheckIn },
      });

      // Collect the IDs of rooms that are booked during this period
      const bookedRoomIds = conflictingBookings.map((booking) => booking.room.toString());

      // Exclude rooms that have overlapping bookings
      rooms = rooms.filter((room) => !bookedRoomIds.includes(room._id.toString()));
    }

    res.render('rooms', {
      title: 'Browse Our Rooms',
      rooms,
      filters: req.query,
    });
  } catch (error) {
    console.error('Error fetching rooms:', error);
    res.status(500).render('error', {
      title: 'Server Error',
      message: 'Unable to load rooms. Please try again later.',
    });
  }
};

/**
 * getRoomDetails - Renders the details page for a single room.
 * Includes the room information and a pre-built booking form.
 *
 * @param {Object} req - Express request object (params: id).
 * @param {Object} res - Express response object.
 * @returns {Promise<void>}
 */
const getRoomDetails = async (req, res) => {
  try {
    const { id } = req.params;

    const room = await Room.findById(id);

    // Return a 404 if the room does not exist
    if (!room) {
      return res.status(404).render('error', {
        title: 'Room Not Found',
        message: 'The room you are looking for does not exist.',
      });
    }

    res.render('roomDetails', {
      title: room.title,
      room,
    });
  } catch (error) {
    console.error('Error fetching room details:', error);
    res.status(500).render('error', {
      title: 'Server Error',
      message: 'Unable to load room details.',
    });
  }
};

module.exports = { getRooms, getRoomDetails };
