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
  let statusCode = err.statusCode || err.status || 500;
  let message    = err.message    || 'Internal Server Error';
  let errors     = null;

  // Mongoose: duplicate key (E11000)
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    const value = err.keyValue?.[field] || '';
    message = `Duplicate value: '${value}' already exists for field '${field}'.`;
  }

  // Mongoose: cast error (bad ObjectId format)
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid value '${err.value}' for field '${err.path}'.`;
  }

  // Mongoose: validation error
  if (err.name === 'ValidationError') {
    statusCode = 422;
    message = 'Validation error';
    errors = Object.values(err.errors).map((e) => ({
      field  : e.path,
      message: e.message,
    }));
  }

  // MongoDB: Transaction not supported (standalone)
  if (
    err.codeName === 'IllegalOperation' ||
    (err.message && (
      err.message.includes('Transaction') ||
      err.message.includes('replica set') ||
      err.message.includes('standalone')
    ))
  ) {
    statusCode = 500;
    message = 'Database transaction error. If using a standalone MongoDB, ensure your atlas/replica-set is configured, or the operation will fallback automatically.';
  }

  // Log server errors with full stack
  if (statusCode >= 500) {
    logger.error(`[${req.method} ${req.originalUrl}] ${err.stack || err.message}`);
  } else {
    logger.warn(`[${req.method} ${req.originalUrl}] ${statusCode} — ${message}`);
  }

  return sendError(res, { statusCode, message, errors });
};

module.exports = { notFound, errorHandler };
