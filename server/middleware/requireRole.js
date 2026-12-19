// Role gate — SKELETON placeholder, owner: Seah Xin Yi (WP5, branch wp5-security).
// Keep the behaviour (403 FORBIDDEN with the shared error shape); harden/extend it with
// your role tests and use it on every protected router.
import { errorBody } from '../lib/errors.js';

export function requireRole(...roles) {
  return function roleGate(req, res, next) {
    if (!req.user) {
      return res.status(401).json(errorBody('UNAUTHENTICATED', 'Sign in first.'));
    }
    if (!roles.includes(req.user.role)) {
      return res
        .status(403)
        .json(errorBody('FORBIDDEN', `Role "${req.user.role}" is not allowed to access this resource.`));
    }
    return next();
  };
}
