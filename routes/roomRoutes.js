/**
 * routes/roomRoutes.js
 * Purpose: Defines routes for browsing and viewing room details.
 *          These are publicly accessible (no authentication required).
 * Author: Developer
 * Date: 2026-07-29
 */

const express = require('express');
const router = express.Router();
const { getRooms, getRoomDetails } = require('../controllers/roomController');

// GET /rooms - Browse all available rooms with optional filters
router.get('/', getRooms);

// GET /rooms/:id - View details of a specific room
router.get('/:id', getRoomDetails);

module.exports = router;
