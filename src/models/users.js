const users = [];
let nextId = 1;

function findByUsername(username) {
  return users.find((user) => user.username === username);
}

function findById(id) {
  return users.find((user) => user.id === id);
}

function createUser(username, hashedPassword, role = 'USER') {
  const user = { id: nextId++, username, password: hashedPassword, role };
  users.push(user);
  return user;
}

module.exports = { findByUsername, findById, createUser };
