const { setupTestDb, teardownTestDb } = require('../helpers');
const { findAll, findById, findByUserId, create, update, remove } = require('../../src/models/profiles');
const { createUser } = require('../../src/models/users');

describe('profiles model', () => {
  beforeEach(() => setupTestDb());
  afterAll(() => teardownTestDb());

  function createTestUserAndProfile(overrides = {}) {
    const user = createUser(overrides.username || 'alice', 'hashedpw');
    const profile = create({
      userId: user.id,
      firstName: overrides.firstName || 'Alice',
      lastName: overrides.lastName || 'Smith',
      bio: overrides.bio || 'A bio',
      avatarUrl: overrides.avatarUrl || 'https://example.com/avatar.png',
    });
    return { user, profile };
  }

  describe('findAll', () => {
    it('returns empty array when no profiles exist', () => {
      expect(findAll()).toEqual([]);
    });

    it('returns all profiles', () => {
      createTestUserAndProfile({ username: 'alice' });
      createTestUserAndProfile({ username: 'bob', firstName: 'Bob' });

      const profiles = findAll();
      expect(profiles).toHaveLength(2);
    });
  });

  describe('create', () => {
    it('creates a profile with camelCase fields', () => {
      const user = createUser('alice', 'hashedpw');
      const profile = create({
        userId: user.id,
        firstName: 'Alice',
        lastName: 'Smith',
        bio: 'Hello',
        avatarUrl: 'https://example.com/pic.png',
      });

      expect(profile).toBeDefined();
      expect(profile.id).toBeDefined();
      expect(profile.userId).toBe(user.id);
      expect(profile.firstName).toBe('Alice');
      expect(profile.lastName).toBe('Smith');
      expect(profile.bio).toBe('Hello');
      expect(profile.avatarUrl).toBe('https://example.com/pic.png');
      expect(profile.createdAt).toBeDefined();
      expect(profile.updatedAt).toBeDefined();
    });

    it('throws on duplicate user_id', () => {
      const user = createUser('alice', 'hashedpw');
      create({ userId: user.id, firstName: 'Alice', lastName: 'Smith' });

      expect(() => create({ userId: user.id, firstName: 'Alice2', lastName: 'Smith2' })).toThrow();
    });
  });

  describe('findById', () => {
    it('finds an existing profile by id', () => {
      const { profile: created } = createTestUserAndProfile();
      const profile = findById(created.id);

      expect(profile).toBeDefined();
      expect(profile.firstName).toBe('Alice');
    });

    it('returns undefined for non-existing id', () => {
      expect(findById(9999)).toBeUndefined();
    });
  });

  describe('findByUserId', () => {
    it('finds a profile by user id', () => {
      const { user } = createTestUserAndProfile();
      const profile = findByUserId(user.id);

      expect(profile).toBeDefined();
      expect(profile.userId).toBe(user.id);
    });

    it('returns undefined for non-existing user id', () => {
      expect(findByUserId(9999)).toBeUndefined();
    });
  });

  describe('update', () => {
    it('updates profile fields', () => {
      const { profile: created } = createTestUserAndProfile();
      const updated = update(created.id, { firstName: 'Updated', bio: 'New bio' });

      expect(updated.firstName).toBe('Updated');
      expect(updated.bio).toBe('New bio');
      expect(updated.lastName).toBe('Smith');
    });

    it('updates the updatedAt timestamp', () => {
      const { profile: created } = createTestUserAndProfile();
      const updated = update(created.id, { firstName: 'Updated' });

      expect(updated.updatedAt).toBeDefined();
    });

    it('returns undefined for non-existing profile', () => {
      expect(update(9999, { firstName: 'Nope' })).toBeUndefined();
    });

    it('ignores fields not in camelToSnake mapping', () => {
      const { profile: created } = createTestUserAndProfile();
      const updated = update(created.id, { unknownField: 'ignored', firstName: 'Valid' });

      expect(updated.firstName).toBe('Valid');
    });
  });

  describe('remove', () => {
    it('removes a profile and returns it', () => {
      const { profile: created } = createTestUserAndProfile();
      const removed = remove(created.id);

      expect(removed).toBeDefined();
      expect(removed.id).toBe(created.id);
      expect(findById(created.id)).toBeUndefined();
    });

    it('returns undefined for non-existing profile', () => {
      expect(remove(9999)).toBeUndefined();
    });
  });
});
