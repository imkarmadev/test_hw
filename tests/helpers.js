const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../src/config');
const getDb = require('../src/db');

function setupTestDb() {
  getDb.closeDb();
  getDb(':memory:');
}

function teardownTestDb() {
  getDb.closeDb();
}

function generateToken(payload) {
  return jwt.sign(
    { id: payload.id || 1, username: payload.username || 'testuser', role: payload.role || 'USER' },
    jwtSecret,
    { expiresIn: '24h' }
  );
}

function createTestUser(username = 'testuser', hashedPassword = '$2a$10$abcdefghijklmnopqrstuuABCDEFGHIJKLMNOPQRSTUVWXYZ01', role = 'USER') {
  const db = getDb();
  const info = db.prepare('INSERT INTO users (username, password, role) VALUES (?, ?, ?)').run(username, hashedPassword, role);
  return db.prepare('SELECT * FROM users WHERE id = ?').get(info.lastInsertRowid);
}

module.exports = { setupTestDb, teardownTestDb, generateToken, createTestUser };
