// SKELETON placeholder — owner: Seah Xin Yi (WP5, branch wp5-security).
// Resolves the leader's throwaway "skeleton-<userId>" token into req.user.
// Replace with JWT verification (jsonwebtoken) and a role claim + expiry.
import { query } from '../db/pool.js';
import { errorBody } from '../lib/errors.js';

export function signSkeletonToken(userId) {
  return `skeleton-${userId}`;
}

export async function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token || !token.startsWith('skeleton-')) {
    return res
      .status(401)
      .json(errorBody('UNAUTHENTICATED', 'Sign in first: send an Authorization: Bearer <token> header.'));
  }
  const userId = Number(token.slice('skeleton-'.length));
  const { rows } = await query(
    `SELECT u.id, u.role, u.display_name, c.id AS child_id
     FROM users u LEFT JOIN children c ON c.user_id = u.id
     WHERE u.id = $1`,
    [userId]
  );
  if (!rows[0]) {
    return res.status(401).json(errorBody('INVALID_TOKEN', 'That session is not valid. Sign in again.'));
  }
  req.user = {
    id: rows[0].id,
    role: rows[0].role,
    name: rows[0].display_name,
    childId: rows[0].child_id ?? null,
  };
  return next();
}
