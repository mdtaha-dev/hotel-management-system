/**
 * controllers/authController.js
 * Purpose: Handles authentication logic for guest users and admin accounts.
 *          Manages registration, login, logout, and session creation.
 * Author: Developer
 * Date: 2026-07-29
 */

const User = require('../models/User');
const Admin = require('../models/Admin');

/**
 * getRegisterPage - Renders the guest registration form.
 *
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 * @returns {void}
 */
const getRegisterPage = (req, res) => {
  res.render('register', {
    title: 'Create an Account',
    formData: {},
    errors: [],
  });
};

/**
 * postRegister - Handles guest user registration.
 * Validates required fields, checks for duplicate email,
 * creates the user, and logs them in via session.
 *
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 * @returns {void}
 */
const postRegister = async (req, res) => {
  try {
    const { name, email, password, confirmPassword, phone } = req.body;
    const errors = [];

    // Server-side validation for all required fields
    if (!name || !name.trim()) {
      errors.push('Full name is required.');
    }

    if (!email || !email.trim()) {
      errors.push('Email address is required.');
    }

    if (!password || password.length < 6) {
      errors.push('Password must be at least 6 characters.');
    }

    if (password !== confirmPassword) {
      errors.push('Passwords do not match.');
    }

    // If validation failed, re-render the form with error messages
    if (errors.length > 0) {
      return res.render('register', {
        title: 'Create an Account',
        formData: { name, email, phone },
        errors,
      });
    }

    // Check if a user with this email already exists
    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });

    if (existingUser) {
      errors.push('An account with this email address already exists.');
      return res.render('register', {
        title: 'Create an Account',
        formData: { name, email, phone },
        errors,
      });
    }

    // Create the new user (password is hashed automatically by the pre-save hook)
    const newUser = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      phone: phone ? phone.trim() : '',
    });

    // Establish a session for the newly registered user
    req.session.user = {
      id: newUser._id,
      name: newUser.name,
      email: newUser.email,
      role: 'guest',
    };

    req.flash('success', 'Account created successfully! Welcome aboard.');
    res.redirect('/rooms');
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).render('register', {
      title: 'Create an Account',
      formData: req.body,
      errors: ['An unexpected error occurred. Please try again.'],
    });
  }
};

/**
 * getLoginPage - Renders the guest login form.
 *
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 * @returns {void}
 */
const getLoginPage = (req, res) => {
  res.render('login', {
    title: 'Guest Login',
    formData: {},
    errors: [],
  });
};

/**
 * postLogin - Authenticates a guest user with email and password.
 * On success, creates a session and redirects to the rooms page.
 *
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 * @returns {void}
 */
const postLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    const errors = [];

    // Validate that both fields were provided
    if (!email || !email.trim()) {
      errors.push('Email address is required.');
    }

    if (!password) {
      errors.push('Password is required.');
    }

    if (errors.length > 0) {
      return res.render('login', {
        title: 'Guest Login',
        formData: { email },
        errors,
      });
    }

    // Find the user by email
    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (!user) {
      errors.push('Invalid email or password.');
      return res.render('login', {
        title: 'Guest Login',
        formData: { email },
        errors,
      });
    }

    // Verify the password against the stored hash
    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      errors.push('Invalid email or password.');
      return res.render('login', {
        title: 'Guest Login',
        formData: { email },
        errors,
      });
    }

    // Create the guest session
    req.session.user = {
      id: user._id,
      name: user.name,
      email: user.email,
      role: 'guest',
    };

    req.flash('success', 'Welcome back! You are now logged in.');
    res.redirect('/rooms');
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).render('login', {
      title: 'Guest Login',
      formData: req.body,
      errors: ['An unexpected error occurred. Please try again.'],
    });
  }
};

/**
 * getAdminLoginPage - Renders the admin login form (separate from guest).
 *
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 * @returns {void}
 */
const getAdminLoginPage = (req, res) => {
  res.render('admin/login', {
    title: 'Admin Login',
    formData: {},
    errors: [],
  });
};

/**
 * postAdminLogin - Authenticates an admin using email and password.
 * On success, creates an admin session and redirects to the dashboard.
 *
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 * @returns {void}
 */
const postAdminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    const errors = [];

    if (!email || !email.trim()) {
      errors.push('Email address is required.');
    }

    if (!password) {
      errors.push('Password is required.');
    }

    if (errors.length > 0) {
      return res.render('admin/login', {
        title: 'Admin Login',
        formData: { email },
        errors,
      });
    }

    // Look up the admin by email
    const admin = await Admin.findOne({ email: email.toLowerCase().trim() });

    if (!admin) {
      errors.push('Invalid admin credentials.');
      return res.render('admin/login', {
        title: 'Admin Login',
        formData: { email },
        errors,
      });
    }

    // Verify the admin password
    const isPasswordValid = await admin.comparePassword(password);

    if (!isPasswordValid) {
      errors.push('Invalid admin credentials.');
      return res.render('admin/login', {
        title: 'Admin Login',
        formData: { email },
        errors,
      });
    }

    // Create the admin session with the 'admin' role
    req.session.user = {
      id: admin._id,
      name: admin.name,
      email: admin.email,
      role: 'admin',
    };

    req.flash('success', 'Welcome to the admin dashboard.');
    res.redirect('/admin/dashboard');
  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).render('admin/login', {
      title: 'Admin Login',
      formData: req.body,
      errors: ['An unexpected error occurred. Please try again.'],
    });
  }
};

/**
 * logout - Destroys the current session and redirects to the home page.
 *
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 * @returns {void}
 */
const logout = (req, res) => {
  // Destroy the session to clear all authentication data
  req.session.destroy((error) => {
    if (error) {
      console.error('Session destruction error:', error);
    }

    res.redirect('/login');
  });
};

module.exports = {
  getRegisterPage,
  postRegister,
  getLoginPage,
  postLogin,
  getAdminLoginPage,
  postAdminLogin,
  logout,
};
