function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    next();
  };
}

function requireOwnerOrAdmin(getResourceUserId) {
  return async (req, res, next) => {
    const resourceUserId = await getResourceUserId(req);

    if (resourceUserId == null) {
      return res.status(404).json({ error: 'Not found' });
    }

    if (req.user.id === resourceUserId || req.user.role === 'ADMIN') {
      return next();
    }

    return res.status(403).json({ error: 'Forbidden' });
  };
}

function requireOwner(getResourceUserId) {
  return async (req, res, next) => {
    const resourceUserId = await getResourceUserId(req);

    if (resourceUserId == null) {
      return res.status(404).json({ error: 'Not found' });
    }

    if (req.user.id === resourceUserId) {
      return next();
    }

    return res.status(403).json({ error: 'Forbidden' });
  };
}

module.exports = { requireRole, requireOwnerOrAdmin, requireOwner };
