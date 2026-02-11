/**
 * Seed script — populates EmployeeAuth + EmployeeProfile collections.
 * Usage: node scripts/seed.js
 */

require('dotenv').config();
const mongoose        = require('mongoose');
const connectDB       = require('../src/config/database');
const EmployeeAuth    = require('../src/models/EmployeeAuth');
const EmployeeProfile = require('../src/models/EmployeeProfile');

// ─── Sample data ──────────────────────────────────────────────────────────────

const authRecords = [
  { employeeId: '1420', employeeEmail: 'venkataramana.g@adityauniversity.in', password: 'Pass@1234' },
  { employeeId: '1421', employeeEmail: 'sample.two@adityauniversity.in',      password: 'Pass@1234' },
];

const profileRecords = [
  {
    employeeCode: '11FreshmanEngineering',
    employeeId  : '1420',
    name        : 'GUNDUBILLI VENKATA RAMANA',
    category    : 'technical',
    department  : 'Freshman Engineering',
    role        : 'Lab Technician',
    designation : 'Lab Technician',
    office      : 'Aditya University',
    phone       : '7382752539',
    email       : 'venkataramana.g@adityauniversity.in',
    isFavorite  : false,
  },
  {
    employeeCode: '12CSE',
    employeeId  : '1421',
    name        : 'SAMPLE EMPLOYEE TWO',
    category    : 'academic',
    department  : 'Computer Science',
    role        : 'Assistant Professor',
    designation : 'Assistant Professor',
    office      : 'Aditya University',
    phone       : '9876543210',
    email       : 'sample.two@adityauniversity.in',
    isFavorite  : false,
  },
];

// ─── Run ──────────────────────────────────────────────────────────────────────

const seed = async () => {
  await connectDB();

  // Clear existing data
  await EmployeeAuth.deleteMany({});
  await EmployeeProfile.deleteMany({});
  console.log('🗑️  Cleared existing records');

  // Insert auth records (passwords are auto-hashed via pre-save hook)
  const authInserted = await EmployeeAuth.insertMany(authRecords);
  console.log(`✅ Seeded ${authInserted.length} auth records`);

  // Insert profile records
  const profileInserted = await EmployeeProfile.insertMany(profileRecords);
  console.log(`✅ Seeded ${profileInserted.length} employee profiles`);

  console.log('\n🔗 Linked by employeeId:');
  profileInserted.forEach((p) => {
    const a = authInserted.find((a) => a.employeeId === p.employeeId);
    console.log(`   ${p.employeeId}  →  Profile: ${p.name}  |  Auth: ${a?.employeeEmail}`);
  });

  await mongoose.connection.close();
  process.exit(0);
};

seed().catch((err) => {
  console.error('❌ Seed failed:', err.message);
  process.exit(1);
});
