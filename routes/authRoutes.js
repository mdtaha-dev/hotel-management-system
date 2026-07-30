/**
 * routes/authRoutes.js
 * Purpose: Defines authentication-related routes for guests and admins.
 *          Maps URLs to the appropriate auth controller functions.
 * Author: Developer
 * Date: 2026-07-29
 */

const express = require('express');
const router = express.Router();
const {
  getRegisterPage,
  postRegister,
  getLoginPage,
  postLogin,
  getAdminLoginPage,
  postAdminLogin,
  logout,
} = require('../controllers/authController');
const { redirectIfAuthenticated } = require('../middleware/authMiddleware');

/*
 * Guest authentication routes
 */

// GET /register - Display the registration form
router.get('/register', redirectIfAuthenticated, getRegisterPage);

// POST /register - Process registration submission
router.post('/register', postRegister);

// GET /login - Display the guest login form
router.get('/login', redirectIfAuthenticated, getLoginPage);

// POST /login - Process guest login submission
router.post('/login', postLogin);

// GET /logout - Destroy the session and redirect
router.get('/logout', logout);

/*
 * Admin authentication routes (separate login page)
 */

// GET /admin/login - Display the admin login form
router.get('/admin/login', redirectIfAuthenticated, getAdminLoginPage);

// POST /admin/login - Process admin login submission
router.post('/admin/login', postAdminLogin);

module.exports = router;
