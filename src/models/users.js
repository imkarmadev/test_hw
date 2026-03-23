const users = [];
let nextId = 1;

function findByUsername(username) {
  return users.find((user) => user.username === username);
}

function createUser(username, hashedPassword) {
  const user = { id: nextId++, username, password: hashedPassword };
  users.push(user);
  return user;
}

module.exports = { findByUsername, createUser };
