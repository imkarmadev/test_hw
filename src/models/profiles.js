const getDb = require('../db');

const camelToSnake = {
  userId: 'user_id',
  firstName: 'first_name',
  lastName: 'last_name',
  bio: 'bio',
  avatarUrl: 'avatar_url',
  createdAt: 'created_at',
  updatedAt: 'updated_at',
};

function toCamelCase(row) {
  if (!row) return undefined;
  return {
    id: row.id,
    userId: row.user_id,
    firstName: row.first_name,
    lastName: row.last_name,
    bio: row.bio,
    avatarUrl: row.avatar_url,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function findAll() {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM profiles').all();
  return rows.map(toCamelCase);
}

function findById(id) {
  const db = getDb();
  const row = db.prepare('SELECT * FROM profiles WHERE id = ?').get(id);
  return toCamelCase(row);
}

function findByUserId(userId) {
  const db = getDb();
  const row = db.prepare('SELECT * FROM profiles WHERE user_id = ?').get(userId);
  return toCamelCase(row);
}

function create({ userId, firstName, lastName, bio, avatarUrl }) {
  const db = getDb();
  const now = new Date().toISOString();
  const result = db.prepare(
    'INSERT INTO profiles (user_id, first_name, last_name, bio, avatar_url, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(userId, firstName, lastName, bio, avatarUrl, now, now);
  return findById(result.lastInsertRowid);
}

function update(id, updates) {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM profiles WHERE id = ?').get(id);
  if (!existing) return undefined;

  const sets = [];
  const values = [];
  for (const [key, value] of Object.entries(updates)) {
    if (value !== undefined && camelToSnake[key]) {
      sets.push(`${camelToSnake[key]} = ?`);
      values.push(value);
    }
  }
  const now = new Date().toISOString();
  sets.push('updated_at = ?');
  values.push(now);
  values.push(id);

  db.prepare(`UPDATE profiles SET ${sets.join(', ')} WHERE id = ?`).run(...values);
  return findById(id);
}

function remove(id) {
  const db = getDb();
  const profile = findById(id);
  if (!profile) return undefined;
  db.prepare('DELETE FROM profiles WHERE id = ?').run(id);
  return profile;
}

module.exports = { findAll, findById, findByUserId, create, update, remove };
