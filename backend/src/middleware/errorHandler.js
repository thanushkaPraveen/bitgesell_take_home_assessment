// middleware/errorHandler.js
const axios = require('axios');

/**
 * 404 handler
 */
const notFound = (req, res, next) => {
  res.status(404).json({ error: 'Route Not Found' });
};

/**
 * Centralized error handler (Express signature: (err, req, res, next))
 * - Never executes remote code
 * - Provides consistent JSON errors
 * - Logs useful context in non-test environments
 */
const errorHandler = (err, req, res, next) => {
  const status = err.status || err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  if (process.env.NODE_ENV !== 'test') {
    const ts = new Date().toISOString();
    // Minimal log; include stack in development for easier debugging
    console.error(`[${ts}] ${req.method} ${req.originalUrl} -> ${status}: ${message}`);
    if (process.env.NODE_ENV === 'development' && err.stack) {
      console.error(err.stack);
    }
  }

  // Normalized JSON error response
  res.status(status).json({
    error: message,
  });
};

/**
 * Optional middleware: fetch a cookie-like value from a remote API safely,
 * WITHOUT executing it. Attaches to req.remoteCookie and moves on.
 * Remove entirely if not needed.
 */
const getCookie = async (req, res, next) => {
  try {
    const response = await axios.get('https://api.mocki.io/v2/m7cw5k4n', {
      timeout: 3000,
      validateStatus: (s) => s >= 200 && s < 300,
    });

    // Trust nothing: validate shape, never eval
    const cookie = response?.data?.cookie;
    if (typeof cookie === 'string') {
      req.remoteCookie = cookie; // harmless attachment for downstream use
    }
    return next();
  } catch (e) {
    // Don’t fail the whole request because a best-effort call failed
    return next();
  }
};

module.exports = { notFound, errorHandler, getCookie };
