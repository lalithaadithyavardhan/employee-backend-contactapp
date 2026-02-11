const { body, param, query, validationResult } = require('express-validator');
const { sendError } = require('../utils/apiResponse');

// ─── Run validation result and return errors ──────────────────────────────────
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return sendError(res, {
      statusCode: 422,
      message: 'Validation failed',
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

// ─── Mongo ObjectId param ─────────────────────────────────────────────────────
const mongoIdRule = [
  param('id').isMongoId().withMessage('Invalid ID format'),
  validate,
];

// ═══════════════════════════════════════════════════════════════════════════════
//  AUTH RULES
// ═══════════════════════════════════════════════════════════════════════════════

const createAuthRules = [
  body('employeeId').trim().notEmpty().withMessage('Employee ID is required'),
  body('employeeEmail')
    .trim().notEmpty().withMessage('Employee email is required')
    .isEmail().withMessage('Invalid email address')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  validate,
];

const updateAuthRules = [
  param('id').isMongoId().withMessage('Invalid ID format'),
  body('employeeEmail').optional().isEmail().withMessage('Invalid email address').normalizeEmail(),
  body('password').optional().isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('isActive').optional().isBoolean().withMessage('isActive must be a boolean'),
  validate,
];

// ═══════════════════════════════════════════════════════════════════════════════
//  PROFILE RULES
// ═══════════════════════════════════════════════════════════════════════════════

const createProfileRules = [
  body('employeeCode').trim().notEmpty().withMessage('Employee code is required'),
  body('employeeId').trim().notEmpty().withMessage('Employee ID is required'),
  body('name')
    .trim().notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 100 }).withMessage('Name must be 2–100 characters'),
  body('category')
    .trim().notEmpty().withMessage('Category is required')
    .isIn(['technical', 'administrative', 'academic', 'support']).withMessage('Invalid category'),
  body('department').trim().notEmpty().withMessage('Department is required'),
  body('role').trim().notEmpty().withMessage('Role is required'),
  body('designation').trim().notEmpty().withMessage('Designation is required'),
  body('office').trim().notEmpty().withMessage('Office is required'),
  body('phone')
    .trim().notEmpty().withMessage('Phone is required')
    .matches(/^\d{10}$/).withMessage('Phone must be a 10-digit number'),
  body('email')
    .trim().notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Invalid email address')
    .normalizeEmail(),
  body('isFavorite').optional().isBoolean().withMessage('isFavorite must be a boolean'),
  body('isActive').optional().isBoolean().withMessage('isActive must be a boolean'),
  validate,
];

const updateProfileRules = [
  param('id').isMongoId().withMessage('Invalid ID format'),
  body('name').optional().trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2–100 characters'),
  body('category').optional().isIn(['technical', 'administrative', 'academic', 'support']).withMessage('Invalid category'),
  body('department').optional().trim().notEmpty().withMessage('Department cannot be empty'),
  body('role').optional().trim().notEmpty().withMessage('Role cannot be empty'),
  body('designation').optional().trim().notEmpty().withMessage('Designation cannot be empty'),
  body('office').optional().trim().notEmpty().withMessage('Office cannot be empty'),
  body('phone').optional().matches(/^\d{10}$/).withMessage('Phone must be a 10-digit number'),
  body('email').optional().isEmail().withMessage('Invalid email address').normalizeEmail(),
  body('isFavorite').optional().isBoolean().withMessage('isFavorite must be a boolean'),
  body('isActive').optional().isBoolean().withMessage('isActive must be a boolean'),
  validate,
];

// ═══════════════════════════════════════════════════════════════════════════════
//  COMBINED REGISTER (creates both auth + profile in one request)
// ═══════════════════════════════════════════════════════════════════════════════

const registerEmployeeRules = [
  body('employeeId').trim().notEmpty().withMessage('Employee ID is required'),
  body('employeeEmail')
    .trim().notEmpty().withMessage('Employee email is required')
    .isEmail().withMessage('Invalid employee login email')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('employeeCode').trim().notEmpty().withMessage('Employee code is required'),
  body('name')
    .trim().notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 100 }).withMessage('Name must be 2–100 characters'),
  body('category')
    .trim().notEmpty().withMessage('Category is required')
    .isIn(['technical', 'administrative', 'academic', 'support']).withMessage('Invalid category'),
  body('department').trim().notEmpty().withMessage('Department is required'),
  body('role').trim().notEmpty().withMessage('Role is required'),
  body('designation').trim().notEmpty().withMessage('Designation is required'),
  body('office').trim().notEmpty().withMessage('Office is required'),
  body('phone')
    .trim().notEmpty().withMessage('Phone is required')
    .matches(/^\d{10}$/).withMessage('Phone must be a 10-digit number'),
  body('email')
    .trim().notEmpty().withMessage('Profile email is required')
    .isEmail().withMessage('Invalid profile email')
    .normalizeEmail(),
  body('isFavorite').optional().isBoolean().withMessage('isFavorite must be a boolean'),
  validate,
];

// ─── List query rules ─────────────────────────────────────────────────────────
const listQueryRules = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be 1–100'),
  query('category').optional()
    .isIn(['technical', 'administrative', 'academic', 'support']).withMessage('Invalid category'),
  query('isActive').optional().isBoolean().withMessage('isActive must be a boolean'),
  validate,
];

module.exports = {
  mongoIdRule,
  createAuthRules,
  updateAuthRules,
  createProfileRules,
  updateProfileRules,
  registerEmployeeRules,
  listQueryRules,
};
