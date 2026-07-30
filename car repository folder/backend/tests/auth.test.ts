import request from 'supertest';
import { freshApp, registerAndLogin } from './testHelpers';

describe('POST /api/auth/register', () => {
  it('creates a new user and returns a token + public user profile', async () => {
    const app = freshApp();
    const res = await request(app).post('/api/auth/register').send({
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      password: 'supersecret',
    });

    expect(res.status).toBe(201);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toMatchObject({ name: 'Ada Lovelace', email: 'ada@example.com', role: 'customer' });
    expect(res.body.user.password_hash).toBeUndefined();
  });

  it('rejects registration with a duplicate email', async () => {
    const app = freshApp();
    await request(app).post('/api/auth/register').send({
      name: 'Ada', email: 'dup@example.com', password: 'supersecret',
    });
    const res = await request(app).post('/api/auth/register').send({
      name: 'Ada 2', email: 'dup@example.com', password: 'supersecret',
    });

    expect(res.status).toBe(409);
  });

  it('rejects a password shorter than 8 characters', async () => {
    const app = freshApp();
    const res = await request(app).post('/api/auth/register').send({
      name: 'Short Pw', email: 'short@example.com', password: 'abc',
    });
    expect(res.status).toBe(400);
  });

  it('rejects registration missing required fields', async () => {
    const app = freshApp();
    const res = await request(app).post('/api/auth/register').send({ email: 'noname@example.com' });
    expect(res.status).toBe(400);
  });
});

describe('POST /api/auth/login', () => {
  it('logs in with correct credentials and returns a token', async () => {
    const app = freshApp();
    await request(app).post('/api/auth/register').send({
      name: 'Grace Hopper', email: 'grace@example.com', password: 'password123',
    });

    const res = await request(app).post('/api/auth/login').send({
      email: 'grace@example.com', password: 'password123',
    });

    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user.email).toBe('grace@example.com');
  });

  it('rejects an incorrect password', async () => {
    const app = freshApp();
    await request(app).post('/api/auth/register').send({
      name: 'Grace Hopper', email: 'grace2@example.com', password: 'password123',
    });

    const res = await request(app).post('/api/auth/login').send({
      email: 'grace2@example.com', password: 'wrong-password',
    });

    expect(res.status).toBe(401);
  });

  it('rejects login for an email that does not exist', async () => {
    const app = freshApp();
    const res = await request(app).post('/api/auth/login').send({
      email: 'ghost@example.com', password: 'password123',
    });
    expect(res.status).toBe(401);
  });
});

describe('Protected routes without a token', () => {
  it('rejects GET /api/vehicles with 401 when no Authorization header is present', async () => {
    const app = freshApp();
    const res = await request(app).get('/api/vehicles');
    expect(res.status).toBe(401);
  });

  it('rejects requests with a malformed token', async () => {
    const app = freshApp();
    const res = await request(app)
      .get('/api/vehicles')
      .set('Authorization', 'Bearer not-a-real-token');
    expect(res.status).toBe(401);
  });
});

// Sanity check that the helper itself works, since other suites depend on it.
describe('registerAndLogin test helper', () => {
  it('returns a usable token', async () => {
    const app = freshApp();
    const { token } = await registerAndLogin(app);
    const res = await request(app).get('/api/vehicles').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
  });
});
