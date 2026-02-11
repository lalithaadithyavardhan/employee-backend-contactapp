const logger = require('../utils/logger');
const { sendError } = require('../utils/apiResponse');

// ─── 404 — Route not found ────────────────────────────────────────────────────

const notFound = (req, res, next) => {
  const err = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  err.statusCode = 404;
  next(err);
};

// ─── Global error handler ─────────────────────────────────────────────────────

const errorHandler = (err, req, res, next) => { // eslint-disable-line no-unused-vars
  let statusCode = err.statusCode || 500;
  let message    = err.message    || 'Internal Server Error';

  // Mongoose: duplicate key
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    message = `Duplicate value for '${field}'. Please use a different value.`;
  }

  // Mongoose: cast error (bad ObjectId)
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid value for field '${err.path}'.`;
  }

  // Mongoose: validation error
  if (err.name === 'ValidationError') {
    statusCode = 422;
    const errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    return sendError(res, { statusCode, message: 'Validation error', errors });
  }

  // Log unexpected server errors
  if (statusCode >= 500) {
    logger.error(err);
  }

  return sendError(res, { statusCode, message });
};

module.exports = { notFound, errorHandler };
