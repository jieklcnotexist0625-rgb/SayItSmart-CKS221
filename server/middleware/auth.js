// WP5 — Security & role-based access (Seah Xin Yi, branch wp5-security).
// Verifies JWT Bearer tokens and attaches { id, role, name, childId } to req.user.
import jwt from 'jsonwebtoken';
import { errorBody } from '../lib/errors.js';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-only-change-me-in-env';
const JWT_EXPIRES_IN = '12h';

export function signToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      role: user.role,
      name: user.displayName ?? user.name,
      childId: user.childId ?? null,
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

export function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res
      .status(401)
      .json(errorBody('UNAUTHENTICATED', 'Sign in first: send an Authorization: Bearer <token> header.'));
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = {
      id: payload.sub,
      role: payload.role,
      name: payload.name,
      childId: payload.childId ?? null,
    };
    return next();
  } catch {
    return res
      .status(401)
      .json(errorBody('INVALID_TOKEN', 'That session is invalid or expired. Sign in again.'));
  }
}