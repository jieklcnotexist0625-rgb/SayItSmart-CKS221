// WP5 — Security & role-based access (Seah Xin Yi, branch wp5-security).
// Admin overview: accounts list and table counts.
import { Router } from 'express';
import { query } from '../db/pool.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';

const router = Router();

router.use(authenticate, requireRole('admin'));

// GET /api/admin/overview
router.get('/overview', async (_req, res, next) => {
  try {
    const { rows: accounts } = await query(
      `SELECT id, username, role, display_name AS "displayName"
       FROM users
       ORDER BY id`
    );

    const { rows: counts } = await query(`
      SELECT
        (SELECT COUNT(*)::int FROM users) AS users,
        (SELECT COUNT(*)::int FROM children) AS children,
        (SELECT COUNT(*)::int FROM packs) AS packs,
        (SELECT COUNT(*)::int FROM cards) AS cards,
        (SELECT COUNT(*)::int FROM attempts) AS attempts
    `);

    return res.json({
      accounts,
      counts: counts[0] ?? { users: 0, children: 0, packs: 0, cards: 0, attempts: 0 },
    });
  } catch (err) {
    return next(err);
  }
});

export default router;