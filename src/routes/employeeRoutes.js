const express = require('express');
const router = express.Router();
const {
  getAllEmployees,
  getEmployeeById,
  getEmployeeByEmpId,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  toggleFavorite,
  deactivateEmployee,
  getEnums
} = require('../controllers/profileController');

// ─── Public / Enum Routes ────────────────────────────────────────────────────
router.get('/meta/enums', getEnums);

// ─── Register / Create Route (Fixing your error) ─────────────────────────────
// ✅ The frontend calls this specific path, so we map it to createEmployee
router.post('/register', createEmployee); 

// ─── Main Employee Routes ────────────────────────────────────────────────────
router.get('/', getAllEmployees);           
router.post('/', createEmployee);           // Keep this for standard REST support

// ─── ID Specific Routes ──────────────────────────────────────────────────────
router.get('/:id', getEmployeeById);        
router.put('/:id', updateEmployee);         
router.patch('/:id', updateEmployee);       

// ─── Special Action Routes ───────────────────────────────────────────────────
router.get('/eid/:employeeId', getEmployeeByEmpId);     
router.patch('/:id/favorite', toggleFavorite);          
router.patch('/:id/deactivate', deactivateEmployee);    
router.delete('/:id', deleteEmployee);                  

// ─── Legacy/Compatibility Routes ─────────────────────────────────────────────
router.delete('/:id/full', deleteEmployee); 

module.exports = router;