const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../app');
const Application = require('../models/Application');

const valid = { company: 'Frigga Cloud', role: 'Software Developer Intern' };

beforeAll(async () => {
  const uri = process.env.MONGO_URI_TEST;
  // Safety guard: these tests delete data
  if (!uri || !uri.includes('test')) {
    throw new Error('Set MONGO_URI_TEST to a database whose name contains "test"');
  }
  await mongoose.connect(uri);
});

beforeEach(async () => {
  await Application.deleteMany({});
});

afterAll(async () => {
  await mongoose.connection.close();
});

describe('POST /api/applications', () => {
  it('creates an application with defaults', async () => {
    const res = await request(app).post('/api/applications').send(valid);
    expect(res.status).toBe(201);
    expect(res.body.status).toBe('Applied');
    expect(res.body._id).toBeDefined();
    expect(await Application.countDocuments()).toBe(1);
  });

  it('rejects a missing company and role', async () => {
    const res = await request(app).post('/api/applications').send({});
    expect(res.status).toBe(400);
    expect(res.body.errors.length).toBeGreaterThan(0);
  });

  it('rejects a negative salary', async () => {
    const res = await request(app).post('/api/applications').send({ ...valid, salary: -5 });
    expect(res.status).toBe(400);
  });

  it('rejects a follow-up date before the applied date', async () => {
    const res = await request(app)
      .post('/api/applications')
      .send({ ...valid, appliedDate: '2026-12-10', followUpDate: '2026-12-01' });
    expect(res.status).toBe(400);
  });

  it('accepts a salary of 0', async () => {
    const res = await request(app)
      .post('/api/applications')
      .send({ ...valid, salary: 0 });
    expect(res.status).toBe(201);
    expect(res.body.salary).toBe(0);
  });

  it('accepts notes of exactly 500 characters', async () => {
    const res = await request(app)
      .post('/api/applications')
      .send({ ...valid, notes: 'a'.repeat(500) });
    expect(res.status).toBe(201);
    expect(res.body.notes).toHaveLength(500);
  });

  it('rejects notes of 501 characters', async () => {
    const res = await request(app)
      .post('/api/applications')
      .send({ ...valid, notes: 'a'.repeat(501) });
    expect(res.status).toBe(400);
    expect(res.body.errors).toBeDefined();
    expect(res.body.errors.some((e) => e.includes('Notes cannot exceed'))).toBe(true);
  });

  it('accepts a follow-up date equal to the applied date', async () => {
    const res = await request(app)
      .post('/api/applications')
      .send({ ...valid, appliedDate: '2026-12-10', followUpDate: '2026-12-10' });
    expect(res.status).toBe(201);
  });
});

describe('GET /api/applications', () => {
  beforeEach(async () => {
    await Application.create([
      { company: 'Google', role: 'Engineer', status: 'Interview' },
      { company: 'Zoho', role: 'Developer', status: 'Applied' }
    ]);
  });

  it('lists all applications', async () => {
    const res = await request(app).get('/api/applications');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
  });

  it('filters by status', async () => {
    const res = await request(app).get('/api/applications?status=Interview');
    expect(res.body).toHaveLength(1);
    expect(res.body[0].company).toBe('Google');
  });

  it('searches by company, case-insensitive', async () => {
    const res = await request(app).get('/api/applications?search=zoho');
    expect(res.body).toHaveLength(1);
  });

  it('rejects an invalid status filter', async () => {
    const res = await request(app).get('/api/applications?status=Hired');
    expect(res.status).toBe(400);
  });
});

describe('single application routes', () => {
  it('returns 400 for a malformed id', async () => {
    const res = await request(app).get('/api/applications/abc');
    expect(res.status).toBe(400);
  });

  it('returns 404 for an id that does not exist', async () => {
    const res = await request(app).get('/api/applications/000000000000000000000000');
    expect(res.status).toBe(404);
  });

  it('updates the status', async () => {
    const created = await Application.create(valid);
    const res = await request(app)
      .patch(`/api/applications/${created._id}/status`)
      .send({ status: 'Offer' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('Offer');
  });

  it('rejects an invalid status', async () => {
    const created = await Application.create(valid);
    const res = await request(app)
      .patch(`/api/applications/${created._id}/status`)
      .send({ status: 'Hired' });
    expect(res.status).toBe(400);
  });

  it('updates details with PUT', async () => {
    const created = await Application.create(valid);
    const res = await request(app)
      .put(`/api/applications/${created._id}`)
      .send({ notes: 'Applied via email' });
    expect(res.status).toBe(200);
    expect(res.body.notes).toBe('Applied via email');
  });

  it('deletes an application', async () => {
    const created = await Application.create(valid);
    const res = await request(app).delete(`/api/applications/${created._id}`);
    expect(res.status).toBe(200);
    expect(await Application.countDocuments()).toBe(0);
  });
});

describe('GET /api/applications/stats', () => {
  it('returns counts per status and a total', async () => {
    await Application.create([
      { ...valid, status: 'Applied' },
      { ...valid, status: 'Applied' },
      { ...valid, status: 'Offer' }
    ]);
    const res = await request(app).get('/api/applications/stats');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ Applied: 2, Interview: 0, Offer: 1, Rejected: 0, total: 3 });
  });
});
