/**
 * app.js
 * Purpose: Entry point for the Hotel Booking Management System.
 *          Configures Express middleware, session handling, view engine,
 *          route mounting, and database connection.
 * Author: Developer
 * Date: 2026-07-29
 */

const express = require('express');
const session = require('express-session');
const flash = require('connect-flash');
const morgan = require('morgan');
const path = require('path');
require('dotenv').config();

const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

const app = express();

/*
 * -------------------------------
 * Database Connection
 * -------------------------------
 */
connectDB();

/*
 * -------------------------------
 * View Engine Configuration
 * -------------------------------
 */
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

/*
 * -------------------------------
 * Middleware Stack
 * -------------------------------
 */

// HTTP request logger for development
app.use(morgan('dev'));

// Body parsers for URL-encoded and JSON payloads
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Serve static assets from the public directory
app.use(express.static(path.join(__dirname, 'public')));

// Session configuration using built-in MemoryStore
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'fallback-secret-change-in-production',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
    },
  })
);

// Flash messages for one-time notifications
app.use(flash());

// Make flash messages and the current session user available to all views
app.use((req, res, next) => {
  res.locals.success_msg = req.flash('success');
  res.locals.error_msg = req.flash('error');
  res.locals.currentUser = req.session.user || null;
  next();
});

/*
 * -------------------------------
 * Route Mounting
 * -------------------------------
 */
const authRoutes = require('./routes/authRoutes');
const roomRoutes = require('./routes/roomRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const adminRoutes = require('./routes/adminRoutes');

app.use('/', authRoutes);
app.use('/rooms', roomRoutes);
app.use('/bookings', bookingRoutes);
app.use('/admin', adminRoutes);

// Home route – render the landing page
app.get('/', (req, res) => {
  res.render('home', { title: 'Welcome' });
});

/*
 * -------------------------------
 * Error Handling
 * -------------------------------
 */

// 404 handler for unknown routes
app.use((req, res, next) => {
  res.status(404).render('error', {
    title: 'Page Not Found',
    message: 'The page you are looking for does not exist.',
  });
});

// Global error handler middleware
app.use(errorHandler);

/*
 * -------------------------------
 * Server Initialization
 * -------------------------------
 */
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Hotel Booking System running on http://localhost:${PORT}`);
});

module.exports = app;
