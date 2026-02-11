/**
 * Employee API — Integration Tests
 * Run: npm test
 *
 * Uses an in-memory MongoDB via jest setup (requires `mongodb-memory-server`).
 * Alternatively, point MONGO_URI at a test database.
 */

process.env.NODE_ENV  = 'test';
process.env.MONGO_URI = 'mongodb://localhost:27017/employee_directory_test';
process.env.PORT      = '5001';
process.env.BCRYPT_SALT_ROUNDS = '1'; // Fast hash for tests

const request  = require('supertest');
const mongoose = require('mongoose');
const app      = require('../src/app');
const Employee = require('../src/models/Employee');

// ─── Sample payload ───────────────────────────────────────────────────────────

const sampleEmployee = {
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
  password     : 'pass123',
};

// ─── Hooks ────────────────────────────────────────────────────────────────────

beforeAll(async () => {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(process.env.MONGO_URI);
  }
});

afterEach(async () => {
  await Employee.deleteMany({});
});

afterAll(async () => {
  await mongoose.connection.close();
});

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('GET /health', () => {
  it('returns 200 and healthy status', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.data.status).toBe('ok');
  });
});

describe('POST /api/v1/employees', () => {
  it('creates an employee and returns 201', async () => {
    const res = await request(app).post('/api/v1/employees').send(sampleEmployee);
    expect(res.statusCode).toBe(201);
    expect(res.body.data.name).toBe(sampleEmployee.name);
    expect(res.body.data.password).toBeUndefined();
  });

  it('returns 422 for missing required fields', async () => {
    const res = await request(app).post('/api/v1/employees').send({ name: 'Test' });
    expect(res.statusCode).toBe(422);
    expect(res.body.errors).toBeDefined();
  });

  it('returns 409 on duplicate employeeCode', async () => {
    await request(app).post('/api/v1/employees').send(sampleEmployee);
    const res = await request(app).post('/api/v1/employees').send(sampleEmployee);
    expect(res.statusCode).toBe(409);
  });
});

describe('GET /api/v1/employees', () => {
  it('returns paginated list', async () => {
    await Employee.create(sampleEmployee);
    const res = await request(app).get('/api/v1/employees');
    expect(res.statusCode).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.meta.total).toBe(1);
  });
});

describe('GET /api/v1/employees/:id', () => {
  it('returns an employee by id', async () => {
    const emp = await Employee.create(sampleEmployee);
    const res = await request(app).get(`/api/v1/employees/${emp._id}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.data.employeeId).toBe(sampleEmployee.employeeId);
  });

  it('returns 404 for unknown id', async () => {
    const fakeId = new mongoose.Types.ObjectId();
    const res = await request(app).get(`/api/v1/employees/${fakeId}`);
    expect(res.statusCode).toBe(404);
  });
});

describe('PATCH /api/v1/employees/:id', () => {
  it('partially updates an employee', async () => {
    const emp = await Employee.create(sampleEmployee);
    const res = await request(app)
      .patch(`/api/v1/employees/${emp._id}`)
      .send({ designation: 'Senior Lab Technician' });
    expect(res.statusCode).toBe(200);
    expect(res.body.data.designation).toBe('Senior Lab Technician');
  });
});

describe('PATCH /api/v1/employees/:id/favorite', () => {
  it('toggles the isFavorite flag', async () => {
    const emp = await Employee.create(sampleEmployee);
    const res = await request(app).patch(`/api/v1/employees/${emp._id}/favorite`);
    expect(res.statusCode).toBe(200);
    expect(res.body.data.isFavorite).toBe(true);
  });
});

describe('DELETE /api/v1/employees/:id', () => {
  it('deletes an employee', async () => {
    const emp = await Employee.create(sampleEmployee);
    const res = await request(app).delete(`/api/v1/employees/${emp._id}`);
    expect(res.statusCode).toBe(200);
    const check = await Employee.findById(emp._id);
    expect(check).toBeNull();
  });
});
