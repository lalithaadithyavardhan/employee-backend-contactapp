/**
 * Employee Directory API — Integration Tests
 * Tests both EmployeeAuth and EmployeeProfile models.
 * Run: npm test
 */

process.env.NODE_ENV           = 'test';
process.env.MONGO_URI          = 'mongodb://localhost:27017/employee_directory_test';
process.env.PORT               = '5001';
process.env.BCRYPT_SALT_ROUNDS = '1'; // Fast hash for tests

const request         = require('supertest');
const mongoose        = require('mongoose');
const app             = require('../src/app');
const EmployeeAuth    = require('../src/models/EmployeeAuth');
const EmployeeProfile = require('../src/models/EmployeeProfile');

// ─── Fixtures ─────────────────────────────────────────────────────────────────

const authPayload = {
  employeeId   : '1420',
  employeeEmail: 'venkataramana.g@adityauniversity.in',
  password     : 'Pass@1234',
};

const profilePayload = {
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
};

const registerPayload = { ...authPayload, ...profilePayload };

// ─── Hooks ────────────────────────────────────────────────────────────────────

beforeAll(async () => {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(process.env.MONGO_URI);
  }
});

afterEach(async () => {
  await EmployeeAuth.deleteMany({});
  await EmployeeProfile.deleteMany({});
});

afterAll(async () => {
  await mongoose.connection.close();
});

// ═══════════════════════════════════════════════════════════════════════════════
//  HEALTH
// ═══════════════════════════════════════════════════════════════════════════════

describe('GET /health', () => {
  it('returns 200 OK', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.data.status).toBe('ok');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
//  COMBINED REGISTER
// ═══════════════════════════════════════════════════════════════════════════════

describe('POST /api/v1/employees/register', () => {
  it('creates both auth and profile records', async () => {
    const res = await request(app).post('/api/v1/employees/register').send(registerPayload);
    expect(res.statusCode).toBe(201);
    expect(res.body.data.auth.employeeId).toBe(registerPayload.employeeId);
    expect(res.body.data.profile.name).toBe(registerPayload.name);
    // Password must never be exposed
    expect(res.body.data.auth.password).toBeUndefined();
  });

  it('returns 422 for missing password', async () => {
    const { password, ...payload } = registerPayload;
    const res = await request(app).post('/api/v1/employees/register').send(payload);
    expect(res.statusCode).toBe(422);
  });

  it('returns 409 on duplicate employeeId', async () => {
    await request(app).post('/api/v1/employees/register').send(registerPayload);
    const res = await request(app).post('/api/v1/employees/register').send(registerPayload);
    expect(res.statusCode).toBe(409);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
//  AUTH CRUD
// ═══════════════════════════════════════════════════════════════════════════════

describe('Auth CRUD', () => {
  it('POST /api/v1/auth — creates auth record (profile must exist first)', async () => {
    await EmployeeProfile.create(profilePayload);
    const res = await request(app).post('/api/v1/auth').send(authPayload);
    expect(res.statusCode).toBe(201);
    expect(res.body.data.employeeEmail).toBe(authPayload.employeeEmail);
    expect(res.body.data.password).toBeUndefined();
  });

  it('PATCH /api/v1/auth/:id — updates email', async () => {
    const auth = await EmployeeAuth.create(authPayload);
    const res = await request(app)
      .patch(`/api/v1/auth/${auth._id}`)
      .send({ employeeEmail: 'newemail@adityauniversity.in' });
    expect(res.statusCode).toBe(200);
    expect(res.body.data.employeeEmail).toBe('newemail@adityauniversity.in');
  });

  it('DELETE /api/v1/auth/:id — deletes auth record', async () => {
    const auth = await EmployeeAuth.create(authPayload);
    const res = await request(app).delete(`/api/v1/auth/${auth._id}`);
    expect(res.statusCode).toBe(200);
    const check = await EmployeeAuth.findById(auth._id);
    expect(check).toBeNull();
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
//  PROFILE CRUD
// ═══════════════════════════════════════════════════════════════════════════════

describe('Profile CRUD', () => {
  it('GET /api/v1/employees — returns paginated list', async () => {
    await EmployeeProfile.create(profilePayload);
    const res = await request(app).get('/api/v1/employees');
    expect(res.statusCode).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.meta.total).toBe(1);
  });

  it('GET /api/v1/employees/:id — returns profile by mongo id', async () => {
    const profile = await EmployeeProfile.create(profilePayload);
    const res = await request(app).get(`/api/v1/employees/${profile._id}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.data.employeeId).toBe(profilePayload.employeeId);
  });

  it('GET /api/v1/employees/eid/:employeeId — returns profile by employeeId', async () => {
    await EmployeeProfile.create(profilePayload);
    const res = await request(app).get(`/api/v1/employees/eid/${profilePayload.employeeId}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.data.name).toBe(profilePayload.name);
  });

  it('GET /api/v1/employees/:id/full — returns profile + auth', async () => {
    await EmployeeAuth.create(authPayload);
    const profile = await EmployeeProfile.create(profilePayload);
    const res = await request(app).get(`/api/v1/employees/${profile._id}/full`);
    expect(res.statusCode).toBe(200);
    expect(res.body.data.auth.employeeId).toBe(authPayload.employeeId);
    expect(res.body.data.auth.password).toBeUndefined();
  });

  it('PATCH /api/v1/employees/:id — partially updates profile', async () => {
    const profile = await EmployeeProfile.create(profilePayload);
    const res = await request(app)
      .patch(`/api/v1/employees/${profile._id}`)
      .send({ designation: 'Senior Lab Technician' });
    expect(res.statusCode).toBe(200);
    expect(res.body.data.designation).toBe('Senior Lab Technician');
  });

  it('PATCH /api/v1/employees/:id/favorite — toggles isFavorite', async () => {
    const profile = await EmployeeProfile.create(profilePayload);
    const res = await request(app).patch(`/api/v1/employees/${profile._id}/favorite`);
    expect(res.statusCode).toBe(200);
    expect(res.body.data.isFavorite).toBe(true);
  });

  it('DELETE /api/v1/employees/:id — hard deletes profile only', async () => {
    const profile = await EmployeeProfile.create(profilePayload);
    const res = await request(app).delete(`/api/v1/employees/${profile._id}`);
    expect(res.statusCode).toBe(200);
    const check = await EmployeeProfile.findById(profile._id);
    expect(check).toBeNull();
  });

  it('DELETE /api/v1/employees/:id/full — deletes profile + auth', async () => {
    await EmployeeAuth.create(authPayload);
    const profile = await EmployeeProfile.create(profilePayload);
    const res = await request(app).delete(`/api/v1/employees/${profile._id}/full`);
    expect(res.statusCode).toBe(200);
    const pCheck = await EmployeeProfile.findById(profile._id);
    const aCheck = await EmployeeAuth.findOne({ employeeId: profilePayload.employeeId });
    expect(pCheck).toBeNull();
    expect(aCheck).toBeNull();
  });

  it('returns 404 for unknown profile id', async () => {
    const fakeId = new mongoose.Types.ObjectId();
    const res = await request(app).get(`/api/v1/employees/${fakeId}`);
    expect(res.statusCode).toBe(404);
  });
});
