const router = require('express').Router();
const auth = require('../middleware/auth');

router.get('/status', auth, (req, res) => {
  res.json({ status: 'ok' });
});

module.exports = router;
