const Employee = require('../models/Employee'); // ✅ Use the Single Unified Model
const { sendSuccess, sendError } = require('../utils/apiResponse');
const logger = require('../utils/logger');
const bcrypt = require('bcryptjs');

// ─── HELPER: Pagination ───────────────────────────────────────────────────────
const getPagination = (page, size) => {
  const limit = size ? +size : 20;
  const offset = page ? (page - 1) * limit : 0;
  return { limit, offset };
};

// ─── GET /employees ──────────────────────────────────────────────────────────
// List employees with Pagination, Search, and Filters
exports.getAllEmployees = async (req, res, next) => {
  try {
    const { page, limit, search, department, category, isActive, isFavorite, sort } = req.query;
    const { limit: queryLimit, offset } = getPagination(page, limit);

    // 1. Build Query Object
    let query = {};

    // Search (Name or Email)
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { employeeCode: { $regex: search, $options: 'i' } }
      ];
    }

    // Filters
    if (department) query.department = department;
    if (category) query.category = category;
    
    if (isActive !== undefined) {
      query.isActive = isActive === 'true';
    }
    
    if (isFavorite !== undefined) {
      query.isFavorite = isFavorite === 'true';
    }

    // 2. Determine Sort Order (default: newest first)
    let sortOptions = { createdAt: -1 };
    if (sort) {
      const parts = sort.split(':');
      sortOptions = { [parts[0]]: parts[1] === 'desc' ? -1 : 1 };
    }

    // 3. Execute Query (Exclude Password)
    const employees = await Employee.find(query)
      .select('-password')
      .sort(sortOptions)
      .skip(offset)
      .limit(queryLimit);

    const totalDocs = await Employee.countDocuments(query);

    return sendSuccess(res, {
      message: 'Employees fetched successfully',
      data: employees,
      meta: {
        total: totalDocs,
        page: page || 1,
        totalPages: Math.ceil(totalDocs / queryLimit),
      },
    });
  } catch (err) {
    next(err);
  }
};

// ─── GET /employees/:id ──────────────────────────────────────────────────────
exports.getEmployeeById = async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.params.id).select('-password');
    
    if (!employee) {
      return sendError(res, { statusCode: 404, message: 'Employee not found' });
    }

    return sendSuccess(res, { message: 'Employee details fetched', data: employee });
  } catch (err) {
    next(err);
  }
};

// ─── GET /employees/eid/:employeeId ──────────────────────────────────────────
exports.getEmployeeByEmpId = async (req, res, next) => {
  try {
    const employee = await Employee.findOne({ employeeId: req.params.employeeId }).select('-password');
    
    if (!employee) {
      return sendError(res, { statusCode: 404, message: 'Employee not found' });
    }

    return sendSuccess(res, { message: 'Employee details fetched', data: employee });
  } catch (err) {
    next(err);
  }
};

// ─── POST /employees ─────────────────────────────────────────────────────────
// (Optional) Admin direct create - similar to Register but without auto-login
exports.createEmployee = async (req, res, next) => {
  try {
    const { email, employeeId, password } = req.body;

    // Check duplicates
    const exists = await Employee.findOne({ $or: [{ email }, { employeeId }] });
    if (exists) {
      return sendError(res, { statusCode: 400, message: 'Employee ID or Email already exists' });
    }

    // Hash Password
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newEmployee = await Employee.create({
      ...req.body,
      password: hashedPassword,
      isActive: true
    });

    const response = newEmployee.toObject();
    delete response.password;

    logger.info(`Admin created employee: ${email}`);
    return sendSuccess(res, { statusCode: 201, message: 'Employee created successfully', data: response });
  } catch (err) {
    next(err);
  }
};

// ─── PATCH /employees/:id ────────────────────────────────────────────────────
// Update profile fields (and password if provided)
exports.updateEmployee = async (req, res, next) => {
  try {
    const updates = { ...req.body };

    // Prevent changing immutable fields if needed
    delete updates.employeeId; 

    // If password is being updated, hash it
    if (updates.password) {
      const salt = await bcrypt.genSalt(12);
      updates.password = await bcrypt.hash(updates.password, salt);
    }

    const updatedEmployee = await Employee.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-password');

    if (!updatedEmployee) {
      return sendError(res, { statusCode: 404, message: 'Employee not found' });
    }

    logger.info(`Employee updated: ${req.params.id}`);
    return sendSuccess(res, { message: 'Employee updated successfully', data: updatedEmployee });
  } catch (err) {
    next(err);
  }
};

// ─── DELETE /employees/:id ───────────────────────────────────────────────────
// Hard delete
exports.deleteEmployee = async (req, res, next) => {
  try {
    const deleted = await Employee.findByIdAndDelete(req.params.id);
    
    if (!deleted) {
      return sendError(res, { statusCode: 404, message: 'Employee not found' });
    }

    logger.info(`Employee permanently deleted: ${req.params.id}`);
    return sendSuccess(res, { message: 'Employee deleted successfully' });
  } catch (err) {
    next(err);
  }
};

// ─── PATCH /employees/:id/favorite ───────────────────────────────────────────
exports.toggleFavorite = async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) return sendError(res, { statusCode: 404, message: 'Employee not found' });

    // Toggle boolean
    employee.isFavorite = !employee.isFavorite;
    await employee.save();

    return sendSuccess(res, { 
      message: `Employee ${employee.isFavorite ? 'added to' : 'removed from'} favorites`, 
      data: { isFavorite: employee.isFavorite } 
    });
  } catch (err) {
    next(err);
  }
};

// ─── PATCH /employees/:id/deactivate ─────────────────────────────────────────
exports.deactivateEmployee = async (req, res, next) => {
  try {
    const employee = await Employee.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    ).select('-password');

    if (!employee) return sendError(res, { statusCode: 404, message: 'Employee not found' });

    return sendSuccess(res, { message: 'Employee deactivated', data: employee });
  } catch (err) {
    next(err);
  }
};

// ─── GET /employees/meta/enums ───────────────────────────────────────────────
// Returns unique values for dropdowns
exports.getEnums = async (req, res, next) => {
  try {
    const departments = await Employee.distinct('department');
    const categories  = await Employee.distinct('category');
    const roles       = await Employee.distinct('role');

    return sendSuccess(res, {
      message: 'Enums fetched',
      data: { departments, categories, roles }
    });
  } catch (err) {
    next(err);
  }
};