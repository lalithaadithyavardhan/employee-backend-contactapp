const express  = require('express');
const router   = express.Router();

const {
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
} = require('../controllers/employeeController');

const {
  createEmployeeRules,
  updateEmployeeRules,
  mongoIdRule,
  listQueryRules,
} = require('../middleware/validation');

// ─── Meta ─────────────────────────────────────────────────────────────────────
router.get('/meta/enums', getEnumValues);

// ─── Collection ───────────────────────────────────────────────────────────────
router.get('/',    listQueryRules, getAllEmployees);
router.post('/add-employee',   createEmployeeRules, createEmployee);

// ─── Lookup by human-readable code ───────────────────────────────────────────
router.get('/code/:employeeCode', getEmployeeByCode);

// ─── Document ─────────────────────────────────────────────────────────────────
router.get('/:id',              mongoIdRule, getEmployeeById);
router.put('/:id',              updateEmployeeRules, replaceEmployee);
router.patch('/:id',            updateEmployeeRules, updateEmployee);
router.delete('/:id',           mongoIdRule, deleteEmployee);

// ─── Actions ──────────────────────────────────────────────────────────────────
router.patch('/:id/favorite',   mongoIdRule, toggleFavorite);
router.patch('/:id/deactivate', mongoIdRule, deactivateEmployee);

module.exports = router;
