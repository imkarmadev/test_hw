const request = require('supertest');
const { setupTestDb, teardownTestDb } = require('../helpers');
const app = require('../../src/app');

describe('profile routes', () => {
  beforeEach(() => setupTestDb());
  afterAll(() => teardownTestDb());

  async function signup(username = 'alice', password = 'password123') {
    const res = await request(app)
      .post('/signup')
      .send({ username, password });
    return res.body.token;
  }

  async function createProfile(token, data = {}) {
    const res = await request(app)
      .post('/profiles')
      .set('Authorization', `Bearer ${token}`)
      .send({
        firstName: data.firstName || 'Alice',
        lastName: data.lastName || 'Smith',
        bio: data.bio || 'A bio',
        avatarUrl: data.avatarUrl || 'https://example.com/avatar.png',
      });
    return res;
  }

  describe('GET /profiles', () => {
    it('returns 401 without a token', async () => {
      const res = await request(app).get('/profiles');
      expect(res.status).toBe(401);
    });

    it('returns empty profiles list', async () => {
      const token = await signup();
      const res = await request(app)
        .get('/profiles')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.profiles).toEqual([]);
    });

    it('returns all profiles', async () => {
      const token1 = await signup('alice');
      await createProfile(token1);
      const token2 = await signup('bob');
      await createProfile(token2, { firstName: 'Bob', lastName: 'Jones' });

      const res = await request(app)
        .get('/profiles')
        .set('Authorization', `Bearer ${token1}`);

      expect(res.status).toBe(200);
      expect(res.body.profiles).toHaveLength(2);
    });
  });

  describe('GET /profiles/:id', () => {
    it('returns a specific profile', async () => {
      const token = await signup();
      const createRes = await createProfile(token);
      const profileId = createRes.body.id;

      const res = await request(app)
        .get(`/profiles/${profileId}`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.firstName).toBe('Alice');
    });

    it('returns 404 for non-existing profile', async () => {
      const token = await signup();
      const res = await request(app)
        .get('/profiles/9999')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(404);
      expect(res.body.error).toBe('Not found');
    });
  });

  describe('POST /profiles', () => {
    it('creates a profile for the authenticated user', async () => {
      const token = await signup();
      const res = await createProfile(token);

      expect(res.status).toBe(201);
      expect(res.body.firstName).toBe('Alice');
      expect(res.body.lastName).toBe('Smith');
      expect(res.body.userId).toBeDefined();
    });

    it('returns 400 when firstName is missing', async () => {
      const token = await signup();
      const res = await request(app)
        .post('/profiles')
        .set('Authorization', `Bearer ${token}`)
        .send({ lastName: 'Smith' });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('firstName and lastName are required');
    });

    it('returns 400 when lastName is missing', async () => {
      const token = await signup();
      const res = await request(app)
        .post('/profiles')
        .set('Authorization', `Bearer ${token}`)
        .send({ firstName: 'Alice' });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('firstName and lastName are required');
    });

    it('returns 409 when profile already exists', async () => {
      const token = await signup();
      await createProfile(token);
      const res = await createProfile(token);

      expect(res.status).toBe(409);
      expect(res.body.error).toBe('Profile already exists');
    });
  });

  describe('PUT /profiles/:id', () => {
    it('updates own profile', async () => {
      const token = await signup();
      const createRes = await createProfile(token);
      const profileId = createRes.body.id;

      const res = await request(app)
        .put(`/profiles/${profileId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ firstName: 'Updated', bio: 'New bio' });

      expect(res.status).toBe(200);
      expect(res.body.firstName).toBe('Updated');
      expect(res.body.bio).toBe('New bio');
      expect(res.body.lastName).toBe('Smith');
    });

    it('returns 403 when updating another user profile', async () => {
      const token1 = await signup('alice');
      const createRes = await createProfile(token1);
      const profileId = createRes.body.id;

      const token2 = await signup('bob');

      const res = await request(app)
        .put(`/profiles/${profileId}`)
        .set('Authorization', `Bearer ${token2}`)
        .send({ firstName: 'Hacked' });

      expect(res.status).toBe(403);
      expect(res.body.error).toBe('Forbidden');
    });

    it('returns 404 when profile does not exist', async () => {
      const token = await signup();
      const res = await request(app)
        .put('/profiles/9999')
        .set('Authorization', `Bearer ${token}`)
        .send({ firstName: 'Nope' });

      expect(res.status).toBe(404);
    });
  });

  describe('DELETE /profiles/:id', () => {
    it('deletes own profile', async () => {
      const token = await signup();
      const createRes = await createProfile(token);
      const profileId = createRes.body.id;

      const res = await request(app)
        .delete(`/profiles/${profileId}`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(204);
    });

    it('returns 403 when deleting another user profile (non-admin)', async () => {
      const token1 = await signup('alice');
      const createRes = await createProfile(token1);
      const profileId = createRes.body.id;

      const token2 = await signup('bob');

      const res = await request(app)
        .delete(`/profiles/${profileId}`)
        .set('Authorization', `Bearer ${token2}`);

      expect(res.status).toBe(403);
      expect(res.body.error).toBe('Forbidden');
    });

    it('returns 404 when profile does not exist', async () => {
      const token = await signup();
      const res = await request(app)
        .delete('/profiles/9999')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(404);
    });

    it('admin can delete any profile', async () => {
      const token1 = await signup('alice');
      const createRes = await createProfile(token1);
      const profileId = createRes.body.id;

      // Create an admin user directly via the db
      const bcrypt = require('bcryptjs');
      const jwt = require('jsonwebtoken');
      const { jwtSecret } = require('../../src/config');
      const { createUser } = require('../../src/models/users');
      const hashedPassword = bcrypt.hashSync('adminpass', 10);
      const adminUser = createUser('admin', hashedPassword, 'ADMIN');
      const adminToken = jwt.sign(
        { id: adminUser.id, username: adminUser.username, role: adminUser.role },
        jwtSecret,
        { expiresIn: '24h' }
      );

      const res = await request(app)
        .delete(`/profiles/${profileId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(204);
    });
  });
});
