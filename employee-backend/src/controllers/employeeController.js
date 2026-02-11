const Employee = require('../models/Employee');
const { sendSuccess, sendError } = require('../utils/apiResponse');
const logger = require('../utils/logger');

// ─── Helper: build filter object from query params ────────────────────────────

const buildFilter = (query) => {
  const filter = {};

  if (query.search) {
    filter.$text = { $search: query.search };
  }
  if (query.category)   filter.category   = query.category;
  if (query.department) filter.department = query.department;
  if (query.isActive !== undefined) {
    filter.isActive = query.isActive === 'true';
  }
  if (query.isFavorite !== undefined) {
    filter.isFavorite = query.isFavorite === 'true';
  }

  return filter;
};

// ─── GET /employees ───────────────────────────────────────────────────────────
//  Query params: page, limit, search, category, department, isActive, isFavorite, sort

const getAllEmployees = async (req, res, next) => {
  try {
    const page  = parseInt(req.query.page,  10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const skip  = (page - 1) * limit;
    const sort  = req.query.sort || 'name'; // e.g. "-createdAt" for descending

    const filter = buildFilter(req.query);

    const [employees, total] = await Promise.all([
      Employee.find(filter).sort(sort).skip(skip).limit(limit).lean(),
      Employee.countDocuments(filter),
    ]);

    return sendSuccess(res, {
      message: 'Employees fetched successfully',
      data: employees,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    next(err);
  }
};

// ─── GET /employees/:id ───────────────────────────────────────────────────────

const getEmployeeById = async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.params.id).lean();

    if (!employee) {
      return sendError(res, { statusCode: 404, message: 'Employee not found' });
    }

    return sendSuccess(res, { message: 'Employee fetched successfully', data: employee });
  } catch (err) {
    next(err);
  }
};

// ─── GET /employees/code/:employeeCode ───────────────────────────────────────

const getEmployeeByCode = async (req, res, next) => {
  try {
    const employee = await Employee.findOne({ employeeCode: req.params.employeeCode }).lean();

    if (!employee) {
      return sendError(res, { statusCode: 404, message: 'Employee not found' });
    }

    return sendSuccess(res, { message: 'Employee fetched successfully', data: employee });
  } catch (err) {
    next(err);
  }
};

// ─── POST /employees ──────────────────────────────────────────────────────────

const createEmployee = async (req, res, next) => {
  try {
    const employee = await Employee.create(req.body);

    // Exclude password from the response
    const result = employee.toObject();
    delete result.password;

    logger.info(`Employee created: ${employee.employeeId} — ${employee.name}`);

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Employee created successfully',
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

// ─── PUT /employees/:id ───────────────────────────────────────────────────────
//  Full replace — requires all mandatory fields

const replaceEmployee = async (req, res, next) => {
  try {
    // Prevent accidental password exposure on update
    const allowedFields = { ...req.body };
    delete allowedFields.__v;

    const employee = await Employee.findByIdAndUpdate(
      req.params.id,
      allowedFields,
      { new: true, runValidators: true, overwrite: true }
    ).lean();

    if (!employee) {
      return sendError(res, { statusCode: 404, message: 'Employee not found' });
    }

    // Strip password from response
    delete employee.password;

    logger.info(`Employee replaced: ${req.params.id}`);

    return sendSuccess(res, { message: 'Employee updated successfully', data: employee });
  } catch (err) {
    next(err);
  }
};

// ─── PATCH /employees/:id ─────────────────────────────────────────────────────
//  Partial update — only supplied fields are changed

const updateEmployee = async (req, res, next) => {
  try {
    // Disallow changing unique identifiers via patch to prevent conflicts
    const { employeeCode, employeeId, ...updateData } = req.body;
    void employeeCode; void employeeId;

    const employee = await Employee.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).lean();

    if (!employee) {
      return sendError(res, { statusCode: 404, message: 'Employee not found' });
    }

    delete employee.password;

    logger.info(`Employee patched: ${req.params.id}`);

    return sendSuccess(res, { message: 'Employee updated successfully', data: employee });
  } catch (err) {
    next(err);
  }
};

// ─── PATCH /employees/:id/favorite ───────────────────────────────────────────
//  Toggle isFavorite flag

const toggleFavorite = async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.params.id);

    if (!employee) {
      return sendError(res, { statusCode: 404, message: 'Employee not found' });
    }

    employee.isFavorite = !employee.isFavorite;
    await employee.save();

    logger.info(`Employee favorite toggled: ${req.params.id} → ${employee.isFavorite}`);

    return sendSuccess(res, {
      message: `Marked as ${employee.isFavorite ? 'favorite' : 'not favorite'}`,
      data: { _id: employee._id, isFavorite: employee.isFavorite },
    });
  } catch (err) {
    next(err);
  }
};

// ─── PATCH /employees/:id/deactivate ─────────────────────────────────────────
//  Soft delete — sets isActive = false

const deactivateEmployee = async (req, res, next) => {
  try {
    const employee = await Employee.findByIdAndUpdate(
      req.params.id,
      { $set: { isActive: false } },
      { new: true }
    ).lean();

    if (!employee) {
      return sendError(res, { statusCode: 404, message: 'Employee not found' });
    }

    delete employee.password;

    logger.info(`Employee deactivated: ${req.params.id}`);

    return sendSuccess(res, { message: 'Employee deactivated successfully', data: employee });
  } catch (err) {
    next(err);
  }
};

// ─── DELETE /employees/:id ────────────────────────────────────────────────────
//  Hard delete

const deleteEmployee = async (req, res, next) => {
  try {
    const employee = await Employee.findByIdAndDelete(req.params.id).lean();

    if (!employee) {
      return sendError(res, { statusCode: 404, message: 'Employee not found' });
    }

    logger.info(`Employee hard-deleted: ${req.params.id} — ${employee.name}`);

    return sendSuccess(res, {
      message: 'Employee deleted successfully',
      data: { _id: employee._id },
    });
  } catch (err) {
    next(err);
  }
};

// ─── GET /employees/meta/enums ────────────────────────────────────────────────

const getEnumValues = (req, res) => {
  return sendSuccess(res, {
    message: 'Enum values fetched',
    data: Employee.getEnumValues(),
  });
};

module.exports = {
  getAllEmployees,
  getEmployeeById,
  getEmployeeByCode,
  createEmployee,
  replaceEmployee,
  updateEmployee,
  toggleFavorite,
  deactivateEmployee,
  deleteEmployee,
  getEnumValues,
};
