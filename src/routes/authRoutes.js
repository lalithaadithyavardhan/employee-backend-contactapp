const express = require('express');
const router = express.Router();
const { 
  login, 
  register, 
  getAllAuth, 
  updateAuth, 
  deleteAuth 
} = require('../controllers/authController');

router.post('/login', login);
router.post('/register', register); // Used for creating new accounts
router.get('/', getAllAuth);
router.patch('/:id', updateAuth);
router.delete('/:id', deleteAuth);

module.exports = router;