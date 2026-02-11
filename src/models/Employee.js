const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema({
  // --- Auth Fields ---
  employeeId: { 
    type: String, 
    required: true, 
    unique: true 
  },
  email: { 
    type: String, 
    required: true, 
    unique: true 
  },
  password: { 
    type: String, 
    required: true, 
    select: false // Hides password by default
  },
  isActive: { 
    type: Boolean, 
    default: true 
  },

  // --- Profile Fields ---
  employeeCode: String,
  name: String,
  category: String,
  department: String,
  role: String,
  designation: String,
  office: String,
  phone: String,
  isFavorite: { 
    type: Boolean, 
    default: false 
  }
}, { timestamps: true });

module.exports = mongoose.model('Employee', employeeSchema);