/**
 * middleware/errorHandler.js
 * Purpose: Global error-handling middleware for the Express application.
 *          Catches unhandled errors thrown in route handlers and returns
 *          an appropriate JSON or rendered error response.
 * Author: Developer
 * Date: 2026-07-29
 */

/**
 * errorHandler - Central error-handling middleware function.
 * Logs the error stack to the console in development, then renders
 * an error page with the status code and message.
 *
 * @param {Error}   err - The error object thrown or passed via next(err).
 * @param {Object}  req - Express request object.
 * @param {Object}  res - Express response object.
 * @param {Function} next - Express next middleware function (unused but required for 4-param signature).
 * @returns {void}
 */
const errorHandler = (err, req, res, next) => {
  // Determine the HTTP status code; default to 500 for server errors
  const statusCode = err.statusCode || 500;

  // Log the error details for debugging purposes
  console.error(`[Error] ${statusCode} - ${err.message}`);
  console.error(err.stack);

  // Render a user-friendly error page
  res.status(statusCode).render('error', {
    title: `Error ${statusCode}`,
    message: err.message || 'An unexpected error occurred. Please try again later.',
  });
};

module.exports = errorHandler;
