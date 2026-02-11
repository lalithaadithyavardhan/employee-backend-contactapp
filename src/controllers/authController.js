const Employee = require('../models/Employee'); // ✅ Updated to use Single Model
const bcrypt = require('bcryptjs');             // ✅ Needed for password hashing/checking
const { sendSuccess, sendError } = require('../utils/apiResponse');
const logger = require('../utils/logger');

// ─── POST /login ──────────────────────────────────────────────────────────────
// ✅ NEW: Authenticate user using the unified Employee model
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // 1. Find user by email and explicitly select the password (hidden by default)
    const user = await Employee.findOne({ email }).select('+password');

    if (!user) {
      return sendError(res, { statusCode: 401, message: 'Invalid credentials' });
    }

    // 2. Check if the user is active
    if (user.isActive === false) {
      return sendError(res, { statusCode: 403, message: 'Account is deactivated' });
    }

    // 3. Verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return sendError(res, { statusCode: 401, message: 'Invalid credentials' });
    }

    // 4. Success - Remove password from response
    const userResponse = user.toObject();
    delete userResponse.password;

    logger.info(`User logged in: ${user.email}`);
    return sendSuccess(res, { 
      message: 'Login successful', 
      data: userResponse 
      // Note: If you use JWT, you would generate and send the token here
    });

  } catch (err) {
    next(err);
  }
};

// ─── POST /register ───────────────────────────────────────────────────────────
// ✅ REPLACED createAuth: Creates the single Employee document (Auth + Profile combined)
const register = async (req, res, next) => {
  try {
    // 1. Check if user already exists
    const existingUser = await Employee.findOne({ 
      $or: [{ email: req.body.email }, { employeeId: req.body.employeeId }] 
    });

    if (existingUser) {
      return sendError(res, { statusCode: 400, message: 'Employee ID or Email already exists' });
    }

    // 2. Hash password manually (if not handled by pre-save hook in model)
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(req.body.password, salt);

    // 3. Create the single Employee document
    const newEmployee = await Employee.create({
      ...req.body,
      password: hashedPassword,
      isActive: true
    });

    // 4. Return success (hide password)
    const responseData = newEmployee.toObject();
    delete responseData.password;

    logger.info(`New employee registered: ${newEmployee.email}`);
    return sendSuccess(res, { statusCode: 201, message: 'Employee registered successfully', data: responseData });

  } catch (err) {
    next(err);
  }
};

// ─── GET /auth ────────────────────────────────────────────────────────────────
// Now returns all employees (acting as the admin list view)
const getAllAuth = async (req, res, next) => {
  try {
    const records = await Employee.find().select('-password').lean();
    return sendSuccess(res, {
      message: 'All employee records fetched',
      data: records,
      meta: { total: records.length },
    });
  } catch (err) {
    next(err);
  }
};

// ─── GET /auth/:id ────────────────────────────────────────────────────────────
const getAuthById = async (req, res, next) => {
  try {
    const record = await Employee.findById(req.params.id).select('-password').lean();
    if (!record) return sendError(res, { statusCode: 404, message: 'Employee not found' });
    return sendSuccess(res, { message: 'Employee found', data: record });
  } catch (err) {
    next(err);
  }
};

// ─── GET /auth/employee/:employeeId ──────────────────────────────────────────
const getAuthByEmployeeId = async (req, res, next) => {
  try {
    const record = await Employee.findOne({ employeeId: req.params.employeeId }).select('-password').lean();
    if (!record) return sendError(res, { statusCode: 404, message: 'Employee not found' });
    return sendSuccess(res, { message: 'Employee found', data: record });
  } catch (err) {
    next(err);
  }
};

// ─── PATCH /auth/:id ──────────────────────────────────────────────────────────
// Updates sensitive info like Password or Email
const updateAuth = async (req, res, next) => {
  try {
    const { password, ...otherUpdates } = req.body;
    let updates = { ...otherUpdates };

    // If updating password, hash it first
    if (password) {
      const salt = await bcrypt.genSalt(12);
      updates.password = await bcrypt.hash(password, salt);
    }

    const record = await Employee.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-password').lean();

    if (!record) return sendError(res, { statusCode: 404, message: 'Employee not found' });

    logger.info(`Employee credentials updated: ${req.params.id}`);
    return sendSuccess(res, { message: 'Employee updated', data: record });
  } catch (err) {
    next(err);
  }
};

// ─── DELETE /auth/:id ─────────────────────────────────────────────────────────
const deleteAuth = async (req, res, next) => {
  try {
    const record = await Employee.findByIdAndDelete(req.params.id).lean();
    if (!record) return sendError(res, { statusCode: 404, message: 'Employee not found' });

    logger.info(`Employee deleted: ${req.params.id}`);
    return sendSuccess(res, { message: 'Employee deleted successfully', data: { _id: record._id } });
  } catch (err) {
    next(err);
  }
};

// ─── PATCH /auth/:id/deactivate ──────────────────────────────────────────────
const deactivateAuth = async (req, res, next) => {
  try {
    const record = await Employee.findByIdAndUpdate(
      req.params.id,
      { $set: { isActive: false } },
      { new: true }
    ).select('-password').lean();

    if (!record) return sendError(res, { statusCode: 404, message: 'Employee not found' });

    logger.info(`Employee deactivated: ${req.params.id}`);
    return sendSuccess(res, { message: 'Employee deactivated', data: record });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  login,          // Export the new login function
  register,       // Export the new register function
  getAllAuth,
  getAuthById,
  getAuthByEmployeeId,
  updateAuth,
  deleteAuth,
  deactivateAuth,
};