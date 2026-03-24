const express = require('express');
const authMiddleware = require('../middleware/auth');
const { requireOwner, requireOwnerOrAdmin } = require('../middleware/authorize');
const { findAll, findById, findByUserId, create, update, remove } = require('../models/profiles');

const router = express.Router();

router.use(authMiddleware);

function getProfileUserId(req) {
  const profile = findById(Number(req.params.id));
  return profile ? profile.userId : null;
}

router.get('/', (req, res) => {
  return res.json({ profiles: findAll() });
});

router.get('/:id', (req, res) => {
  const profile = findById(Number(req.params.id));
  if (!profile) {
    return res.status(404).json({ error: 'Not found' });
  }
  return res.json(profile);
});

router.post('/', (req, res) => {
  const { firstName, lastName, bio, avatarUrl } = req.body;

  if (!firstName || !lastName) {
    return res.status(400).json({ error: 'firstName and lastName are required' });
  }

  if (findByUserId(req.user.id)) {
    return res.status(409).json({ error: 'Profile already exists' });
  }

  const profile = create({ userId: req.user.id, firstName, lastName, bio, avatarUrl });
  return res.status(201).json(profile);
});

router.put('/:id', requireOwner(getProfileUserId), (req, res) => {
  const { firstName, lastName, bio, avatarUrl } = req.body;
  const profile = update(Number(req.params.id), { firstName, lastName, bio, avatarUrl });
  if (!profile) {
    return res.status(404).json({ error: 'Not found' });
  }
  return res.json(profile);
});

router.delete('/:id', requireOwnerOrAdmin(getProfileUserId), (req, res) => {
  const removed = remove(Number(req.params.id));
  if (!removed) {
    return res.status(404).json({ error: 'Not found' });
  }
  return res.status(204).send();
});

module.exports = router;
