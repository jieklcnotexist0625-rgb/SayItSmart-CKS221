// WP5 — Security & role-based access (Seah Xin Yi, branch wp5-security).
// Read-only parent endpoints scoped strictly to children linked to req.user.id.
import { Router } from 'express';
import { query } from '../db/pool.js';
import { errorBody } from '../lib/errors.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';

const router = Router();

router.use(authenticate, requireRole('parent'));

async function getChildSummary(childId) {
  const { rows: childRows } = await query(
    `SELECT id, display_name AS "displayName", avatar, parent_user_id AS "parentUserId"
     FROM children
     WHERE id = $1`,
    [childId]
  );
  const child = childRows[0];
  if (!child) return null;

  const { rows: totalRows } = await query(
    `SELECT
       COUNT(*)::int AS attempts,
       COUNT(DISTINCT card_id)::int AS "cardsPractised",
       COALESCE(SUM(CASE WHEN correct THEN 1 ELSE 0 END), 0)::int AS stars
     FROM attempts
     WHERE child_id = $1`,
    [childId]
  );

  const { rows: packRows } = await query(
    `SELECT
       p.id AS "packId",
       p.title,
       COUNT(a.id)::int AS attempts,
       COUNT(DISTINCT a.card_id)::int AS "cardsPractised",
       COALESCE(SUM(CASE WHEN a.correct THEN 1 ELSE 0 END), 0)::int AS stars
     FROM packs p
     LEFT JOIN cards c ON c.pack_id = p.id
     LEFT JOIN attempts a ON a.card_id = c.id AND a.child_id = $1
     GROUP BY p.id, p.title
     ORDER BY p.id`,
    [childId]
  );

  return {
    id: child.id,
    displayName: child.displayName,
    avatar: child.avatar,
    parentUserId: child.parentUserId,
    totals: totalRows[0] ?? { attempts: 0, cardsPractised: 0, stars: 0 },
    packs: packRows,
  };
}

// GET /api/parent/summary — only children where parent_user_id = req.user.id
router.get('/summary', async (req, res, next) => {
  try {
    const { rows: childRows } = await query(
      `SELECT id FROM children WHERE parent_user_id = $1 ORDER BY id`,
      [req.user.id]
    );
    const children = [];
    for (const row of childRows) {
      const summary = await getChildSummary(row.id);
      if (summary) {
        const { parentUserId, ...publicSummary } = summary;
        children.push(publicSummary);
      }
    }
    return res.json({ children });
  } catch (err) {
    return next(err);
  }
});

// GET /api/parent/children/:childId/summary
router.get('/children/:childId/summary', async (req, res, next) => {
  try {
    const childId = Number(req.params.childId);
    if (!Number.isInteger(childId) || childId <= 0) {
      return res.status(404).json(errorBody('CHILD_NOT_FOUND', 'Child not found.'));
    }

    const summary = await getChildSummary(childId);
    if (!summary) {
      return res.status(404).json(errorBody('CHILD_NOT_FOUND', 'Child not found.'));
    }

    if (summary.parentUserId !== req.user.id) {
      return res
        .status(403)
        .json(errorBody('FORBIDDEN', 'You do not have permission to view this child.'));
    }

    const { parentUserId, ...publicSummary } = summary;
    return res.json({ child: publicSummary });
  } catch (err) {
    return next(err);
  }
});

export default router;