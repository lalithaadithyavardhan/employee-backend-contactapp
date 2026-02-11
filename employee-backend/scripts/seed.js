/**
 * Seed script — populates the database with sample employee data.
 * Usage: node scripts/seed.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const Employee = require('../src/models/Employee');
const connectDB = require('../src/config/database');

const employees = [
  {
    employeeCode : '11FreshmanEngineering',
    name         : 'GUNDUBILLI VENKATA RAMANA',
    category     : 'technical',
    department   : 'Freshman Engineering',
    role         : 'Lab Technician',
    designation  : 'Lab Technician',
    office       : 'Aditya University',
    phone        : '7382752539',
    email        : 'venkataramana.g@adityauniversity.in',
    isFavorite   : false,
    employeeId   : '1420',
    password     : 'Pass@1234',
  },
  {
    employeeCode : '12CSE',
    name         : 'SAMPLE EMPLOYEE TWO',
    category     : 'academic',
    department   : 'Computer Science',
    role         : 'Assistant Professor',
    designation  : 'Assistant Professor',
    office       : 'Aditya University',
    phone        : '9876543210',
    email        : 'sample.two@adityauniversity.in',
    isFavorite   : false,
    employeeId   : '1421',
    password     : 'Pass@1234',
  },
];

const seed = async () => {
  await connectDB();
  await Employee.deleteMany({});
  const inserted = await Employee.insertMany(employees);
  console.log(`✅ Seeded ${inserted.length} employees`);
  await mongoose.connection.close();
  process.exit(0);
};

seed().catch((err) => {
  console.error('❌ Seed failed:', err.message);
  process.exit(1);
});
