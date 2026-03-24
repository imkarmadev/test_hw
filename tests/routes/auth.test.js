const request = require('supertest');
const { setupTestDb, teardownTestDb } = require('../helpers');
const app = require('../../src/app');

describe('auth routes', () => {
  beforeEach(() => setupTestDb());
  afterAll(() => teardownTestDb());

  describe('POST /signup', () => {
    it('creates a user and returns a token', async () => {
      const res = await request(app)
        .post('/signup')
        .send({ username: 'alice', password: 'password123' });

      expect(res.status).toBe(201);
      expect(res.body.token).toBeDefined();
    });

    it('returns 400 when username is missing', async () => {
      const res = await request(app)
        .post('/signup')
        .send({ password: 'password123' });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Username and password are required');
    });

    it('returns 400 when password is missing', async () => {
      const res = await request(app)
        .post('/signup')
        .send({ username: 'alice' });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Username and password are required');
    });

    it('returns 409 when username already exists', async () => {
      await request(app)
        .post('/signup')
        .send({ username: 'alice', password: 'password123' });

      const res = await request(app)
        .post('/signup')
        .send({ username: 'alice', password: 'password456' });

      expect(res.status).toBe(409);
      expect(res.body.error).toBe('Username already exists');
    });
  });

  describe('POST /login', () => {
    beforeEach(async () => {
      await request(app)
        .post('/signup')
        .send({ username: 'alice', password: 'password123' });
    });

    it('returns a token for valid credentials', async () => {
      const res = await request(app)
        .post('/login')
        .send({ username: 'alice', password: 'password123' });

      expect(res.status).toBe(200);
      expect(res.body.token).toBeDefined();
    });

    it('returns 400 when username is missing', async () => {
      const res = await request(app)
        .post('/login')
        .send({ password: 'password123' });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Username and password are required');
    });

    it('returns 400 when password is missing', async () => {
      const res = await request(app)
        .post('/login')
        .send({ username: 'alice' });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Username and password are required');
    });

    it('returns 401 for wrong password', async () => {
      const res = await request(app)
        .post('/login')
        .send({ username: 'alice', password: 'wrongpassword' });

      expect(res.status).toBe(401);
      expect(res.body.error).toBe('Invalid credentials');
    });

    it('returns 401 for non-existing user', async () => {
      const res = await request(app)
        .post('/login')
        .send({ username: 'nonexistent', password: 'password123' });

      expect(res.status).toBe(401);
      expect(res.body.error).toBe('Invalid credentials');
    });
  });
});
