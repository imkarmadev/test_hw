const request = require('supertest');
const { setupTestDb, teardownTestDb, generateToken } = require('../helpers');
const app = require('../../src/app');

describe('status routes', () => {
  beforeEach(() => setupTestDb());
  afterAll(() => teardownTestDb());

  describe('GET /status', () => {
    it('returns 401 without a token', async () => {
      const res = await request(app).get('/status');

      expect(res.status).toBe(401);
      expect(res.body.error).toBe('No token provided');
    });

    it('returns ok with a valid token', async () => {
      const token = generateToken({ id: 1, username: 'testuser', role: 'USER' });
      const res = await request(app)
        .get('/status')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('ok');
    });

    it('returns 401 with an invalid token', async () => {
      const res = await request(app)
        .get('/status')
        .set('Authorization', 'Bearer invalidtoken');

      expect(res.status).toBe(401);
      expect(res.body.error).toBe('Invalid token');
    });
  });
});
