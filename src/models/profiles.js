const profiles = [];
let nextId = 1;

function findAll() {
  return profiles;
}

function findById(id) {
  return profiles.find((profile) => profile.id === id);
}

function findByUserId(userId) {
  return profiles.find((profile) => profile.userId === userId);
}

function create({ userId, firstName, lastName, bio, avatarUrl }) {
  const now = new Date().toISOString();
  const profile = {
    id: nextId++,
    userId,
    firstName,
    lastName,
    bio,
    avatarUrl,
    createdAt: now,
    updatedAt: now,
  };
  profiles.push(profile);
  return profile;
}

function update(id, { firstName, lastName, bio, avatarUrl }) {
  const profile = profiles.find((p) => p.id === id);
  if (!profile) return null;

  if (firstName !== undefined) profile.firstName = firstName;
  if (lastName !== undefined) profile.lastName = lastName;
  if (bio !== undefined) profile.bio = bio;
  if (avatarUrl !== undefined) profile.avatarUrl = avatarUrl;
  profile.updatedAt = new Date().toISOString();

  return profile;
}

function remove(id) {
  const index = profiles.findIndex((p) => p.id === id);
  if (index === -1) return false;
  profiles.splice(index, 1);
  return true;
}

module.exports = { findAll, findById, findByUserId, create, update, remove };
