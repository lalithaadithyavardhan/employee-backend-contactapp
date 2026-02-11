// employee-backend/createAdmin.js
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Employee = require('./src/models/Employee'); // Ensure path is correct

const createAdmin = async () => {
  try {
    // 1. Connect
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    
    // 2. Define Admin
    const email = 'superadmin@aditya.ac.in';
    const password = 'Admin@123';
    
    // 3. Delete if exists (to reset password)
    await Employee.deleteOne({ email });

    // 4. Create new
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);

    await Employee.create({
      employeeId: 'ADMIN_SUPER',
      employeeCode: 'SA01',
      name: 'Super Admin',
      email: email,
      password: hashedPassword,
      isActive: true,
      role: 'Admin',
      department: 'Administration'
    });

    console.log('✅ Success! Admin created.');
    console.log('-------------------------------------');
    console.log('📧 Email:    ' + email);
    console.log('🔑 Password: ' + password);
    console.log('-------------------------------------');

  } catch (err) {
    console.error('❌ Error:', err.message);
  } finally {
    mongoose.connection.close();
  }
};

createAdmin();