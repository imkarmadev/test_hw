const { setupTestDb, teardownTestDb } = require('../helpers');
const { findByUsername, findById, createUser } = require('../../src/models/users');

describe('users model', () => {
  beforeEach(() => setupTestDb());
  afterAll(() => teardownTestDb());

  describe('createUser', () => {
    it('creates a user and returns it', () => {
      const user = createUser('alice', 'hashedpw123', 'USER');

      expect(user).toBeDefined();
      expect(user.id).toBeDefined();
      expect(user.username).toBe('alice');
      expect(user.password).toBe('hashedpw123');
      expect(user.role).toBe('USER');
    });

    it('defaults role to USER', () => {
      const user = createUser('bob', 'hashedpw123');

      expect(user.role).toBe('USER');
    });

    it('throws on duplicate username', () => {
      createUser('alice', 'pw1');

      expect(() => createUser('alice', 'pw2')).toThrow();
    });
  });

  describe('findByUsername', () => {
    it('finds an existing user by username', () => {
      createUser('alice', 'hashedpw123');
      const user = findByUsername('alice');

      expect(user).toBeDefined();
      expect(user.username).toBe('alice');
    });

    it('returns undefined for non-existing username', () => {
      const user = findByUsername('nonexistent');

      expect(user).toBeUndefined();
    });
  });

  describe('findById', () => {
    it('finds an existing user by id', () => {
      const created = createUser('alice', 'hashedpw123');
      const user = findById(created.id);

      expect(user).toBeDefined();
      expect(user.username).toBe('alice');
    });

    it('returns undefined for non-existing id', () => {
      const user = findById(9999);

      expect(user).toBeUndefined();
    });
  });
});
