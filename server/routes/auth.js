// SKELETON placeholder — owner: Seah Xin Yi (WP5, branch wp5-security).
// This is the leader's throwaway login so the WP1 screens can be clicked through:
// the "token" is just "skeleton-<userId>" — not signed, not expiring, not production.
// Replace this file with the real thing: POST /login (bcrypt + JWT carrying the role),
// POST /child-login (picture PIN -> JWT), GET /children, GET /me.
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { query } from '../db/pool.js';
import { errorBody } from '../lib/errors.js';
import { authenticate, signSkeletonToken } from '../middleware/auth.js';

const router = Router();

// Public: avatars + first names for the child sign-in screen.
router.get('/children', async (_req, res) => {
  const { rows } = await query(
    `SELECT id, display_name AS "displayName", avatar FROM children ORDER BY id`
  );
  res.json({ children: rows });
});

// POST /api/auth/login  { username, password }
router.post('/login', async (req, res) => {
  const { username, password } = req.body ?? {};
  if (typeof username !== 'string' || typeof password !== 'string' || !username.trim() || !password) {
    return res.status(400).json(errorBody('VALIDATION_ERROR', 'Username and password are required.'));
  }
  const { rows } = await query(
    `SELECT id, username, password_hash, role, display_name FROM users WHERE username = $1`,
    [username.trim().toLowerCase()]
  );
  const user = rows[0];
  const ok = user ? await bcrypt.compare(password, user.password_hash) : false;
  if (!user || !ok) {
    return res.status(401).json(errorBody('INVALID_CREDENTIALS', 'Username or password is incorrect.'));
  }
  if (user.role === 'child') {
    return res.status(403).json(errorBody('PICTURE_PIN_REQUIRED', 'Children sign in with their picture PIN.'));
  }
  return res.json({
    token: signSkeletonToken(user.id),
    user: { id: user.id, username: user.username, role: user.role, displayName: user.display_name },
  });
});

// POST /api/auth/child-login  { childId, pin: "0-2-3" }
router.post('/child-login', async (req, res) => {
  const { childId, pin } = req.body ?? {};
  if (!Number.isInteger(childId) || typeof pin !== 'string' || !/^\d(-\d){2}$/.test(pin)) {
    return res.status(400).json(errorBody('VALIDATION_ERROR', 'childId and a three-picture pin are required.'));
  }
  const { rows } = await query(
    `SELECT id, user_id, display_name, avatar, pin_hash FROM children WHERE id = $1`,
    [childId]
  );
  const child = rows[0];
  const ok = child ? await bcrypt.compare(pin, child.pin_hash) : false;
  if (!child || !ok) {
    return res.status(401).json(errorBody('INVALID_PIN', "That is not quite right. Let's try again."));
  }
  return res.json({
    token: signSkeletonToken(child.user_id ?? 0),
    user: {
      id: child.user_id ?? 0,
      username: null,
      role: 'child',
      displayName: child.display_name,
      childId: child.id,
      avatar: child.avatar,
    },
  });
});

router.get('/me', authenticate, async (req, res) => {
  let avatar = null;
  if (req.user.role === 'child' && req.user.childId) {
    const { rows } = await query(`SELECT avatar FROM children WHERE id = $1`, [req.user.childId]);
    avatar = rows[0]?.avatar ?? null;
  }
  res.json({ user: { ...req.user, avatar } });
});

export default router;
