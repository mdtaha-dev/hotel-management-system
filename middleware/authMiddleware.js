/**
 * middleware/authMiddleware.js
 * Purpose: Provides session-based authentication and authorization middleware.
 *          Protects routes that require a logged-in user or admin role.
 * Author: Developer
 * Date: 2026-07-29
 */

/**
 * requireAuth - Middleware that ensures a guest user is authenticated.
 * If the session does not contain a user object (or the role is not 'guest'),
 * the request is redirected to the login page with an error flash message.
 *
 * @param {Object}   req - Express request object.
 * @param {Object}   res - Express response object.
 * @param {Function} next - Express next middleware function.
 * @returns {void}
 */
const requireAuth = (req, res, next) => {
  // Check if the session has a user and the user has the 'guest' role
  if (!req.session.user || req.session.user.role !== 'guest') {
    req.flash('error', 'Please log in to access this page.');
    return res.redirect('/login');
  }

  next();
};

/**
 * requireAdmin - Middleware that ensures an admin is authenticated.
 * If the session does not contain an admin or the role is not 'admin',
 * the request is redirected to the admin login page.
 *
 * @param {Object}   req - Express request object.
 * @param {Object}   res - Express response object.
 * @param {Function} next - Express next middleware function.
 * @returns {void}
 */
const requireAdmin = (req, res, next) => {
  // Check if the session has a user with the 'admin' role
  if (!req.session.user || req.session.user.role !== 'admin') {
    req.flash('error', 'Please log in as an administrator.');
    return res.redirect('/admin/login');
  }

  next();
};

/**
 * redirectIfAuthenticated - Middleware that redirects already-logged-in users
 * away from login/register pages. Prevents duplicate sessions.
 *
 * @param {Object}   req - Express request object.
 * @param {Object}   res - Express response object.
 * @param {Function} next - Express next middleware function.
 * @returns {void}
 */
const redirectIfAuthenticated = (req, res, next) => {
  if (req.session.user) {
    // Redirect guests to rooms, admins to dashboard
    if (req.session.user.role === 'admin') {
      return res.redirect('/admin/dashboard');
    }
    return res.redirect('/rooms');
  }

  next();
};

module.exports = { requireAuth, requireAdmin, redirectIfAuthenticated };
