const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// ─── Sub-schemas ──────────────────────────────────────────────────────────────

const CATEGORIES   = ['technical', 'administrative', 'academic', 'support'];
const DEPARTMENTS  = [
  'Freshman Engineering',
  'Computer Science',
  'Electronics & Communication',
  'Mechanical Engineering',
  'Civil Engineering',
  'Electrical Engineering',
  'Information Technology',
  'Administration',
  'Library',
  'Other',
];

// ─── Main Schema ──────────────────────────────────────────────────────────────

const employeeSchema = new mongoose.Schema(
  {
    // Human-readable unique ID (e.g. "11FreshmanEngineering")
    employeeCode: {
      type: String,
      required: [true, 'Employee code is required'],
      unique: true,
      trim: true,
    },

    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [100, 'Name must not exceed 100 characters'],
    },

    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: { values: CATEGORIES, message: '{VALUE} is not a valid category' },
      lowercase: true,
    },

    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true,
    },

    role: {
      type: String,
      required: [true, 'Role is required'],
      trim: true,
    },

    designation: {
      type: String,
      required: [true, 'Designation is required'],
      trim: true,
    },

    office: {
      type: String,
      required: [true, 'Office is required'],
      trim: true,
    },

    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      match: [/^\d{10}$/, 'Phone must be a 10-digit number'],
    },

    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },

    isFavorite: {
      type: Boolean,
      default: false,
    },

    employeeId: {
      type: String,
      required: [true, 'Employee ID is required'],
      unique: true,
      trim: true,
    },

    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // Never returned in queries unless explicitly requested
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ─── Indexes ──────────────────────────────────────────────────────────────────

employeeSchema.index({ name: 'text', email: 'text', department: 'text' });
employeeSchema.index({ department: 1, category: 1 });
employeeSchema.index({ isActive: 1 });

// ─── Pre-save hook: hash password ────────────────────────────────────────────

employeeSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS, 10) || 12;
  this.password = await bcrypt.hash(this.password, saltRounds);
  next();
});

// ─── Pre-findOneAndUpdate hook: hash password if being updated ────────────────

employeeSchema.pre('findOneAndUpdate', async function (next) {
  const update = this.getUpdate();
  if (update.password) {
    const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS, 10) || 12;
    update.password = await bcrypt.hash(update.password, saltRounds);
  }
  next();
});

// ─── Instance method: compare password ───────────────────────────────────────

employeeSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// ─── Static method: list allowed enum values ─────────────────────────────────

employeeSchema.statics.getEnumValues = () => ({ categories: CATEGORIES, departments: DEPARTMENTS });

const Employee = mongoose.model('Employee', employeeSchema);

module.exports = Employee;
