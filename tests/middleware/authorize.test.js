const { requireRole, requireOwnerOrAdmin, requireOwner } = require('../../src/middleware/authorize');

describe('authorize middleware', () => {
  let req, res, next;

  beforeEach(() => {
    req = { user: { id: 1, role: 'USER' } };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    next = jest.fn();
  });

  describe('requireRole', () => {
    it('calls next when user has matching role', () => {
      const middleware = requireRole('USER');
      middleware(req, res, next);

      expect(next).toHaveBeenCalled();
    });

    it('calls next when user has one of multiple allowed roles', () => {
      req.user.role = 'ADMIN';
      const middleware = requireRole('USER', 'ADMIN');
      middleware(req, res, next);

      expect(next).toHaveBeenCalled();
    });

    it('returns 403 when user does not have matching role', () => {
      const middleware = requireRole('ADMIN');
      middleware(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({ error: 'Forbidden' });
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe('requireOwnerOrAdmin', () => {
    it('calls next when user is the resource owner', async () => {
      const getResourceUserId = jest.fn().mockResolvedValue(1);
      const middleware = requireOwnerOrAdmin(getResourceUserId);

      await middleware(req, res, next);

      expect(next).toHaveBeenCalled();
    });

    it('calls next when user is admin (not owner)', async () => {
      req.user = { id: 2, role: 'ADMIN' };
      const getResourceUserId = jest.fn().mockResolvedValue(1);
      const middleware = requireOwnerOrAdmin(getResourceUserId);

      await middleware(req, res, next);

      expect(next).toHaveBeenCalled();
    });

    it('returns 403 when user is neither owner nor admin', async () => {
      req.user = { id: 2, role: 'USER' };
      const getResourceUserId = jest.fn().mockResolvedValue(1);
      const middleware = requireOwnerOrAdmin(getResourceUserId);

      await middleware(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({ error: 'Forbidden' });
      expect(next).not.toHaveBeenCalled();
    });

    it('returns 404 when resource is not found', async () => {
      const getResourceUserId = jest.fn().mockResolvedValue(null);
      const middleware = requireOwnerOrAdmin(getResourceUserId);

      await middleware(req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ error: 'Not found' });
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe('requireOwner', () => {
    it('calls next when user is the resource owner', async () => {
      const getResourceUserId = jest.fn().mockResolvedValue(1);
      const middleware = requireOwner(getResourceUserId);

      await middleware(req, res, next);

      expect(next).toHaveBeenCalled();
    });

    it('returns 403 when user is not the owner even if admin', async () => {
      req.user = { id: 2, role: 'ADMIN' };
      const getResourceUserId = jest.fn().mockResolvedValue(1);
      const middleware = requireOwner(getResourceUserId);

      await middleware(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({ error: 'Forbidden' });
      expect(next).not.toHaveBeenCalled();
    });

    it('returns 404 when resource is not found', async () => {
      const getResourceUserId = jest.fn().mockResolvedValue(null);
      const middleware = requireOwner(getResourceUserId);

      await middleware(req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ error: 'Not found' });
      expect(next).not.toHaveBeenCalled();
    });
  });
});
