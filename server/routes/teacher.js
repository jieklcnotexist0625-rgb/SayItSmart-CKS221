// Teacher dashboard + printable report (owner: Lim Chin Jiek).
// Both endpoints call the SAME getChildSummary() function, so the numbers a teacher sees on
// the dashboard are exactly the numbers that get printed in the report.
import { Router } from 'express';
import { query } from '../db/pool.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';
import { errorBody } from '../lib/errors.js';

const router = Router();
// Only teachers and administrators may read class data. WP5 (Seah) owns requireRole/auth.
router.use(authenticate, requireRole('teacher', 'admin'));

// One child's numbers: totals, per pack, last 7 days, recent attempts.
// Exported so the parent summary (WP5) can reuse the same numbers without copying SQL.
export async function getChildSummary(childId) {
  const childRes = await query(
    `SELECT id, display_name AS "displayName", avatar FROM children WHERE id = $1`,
    [childId]
  );
  const child = childRes.rows[0];
  if (!child) return null;

  const totalsRes = await query(
    `SELECT COUNT(*)::int AS attempts,
            COUNT(*) FILTER (WHERE correct)::int AS stars,
            COUNT(DISTINCT card_id)::int AS "cardsPractised",
            MAX(created_at) AS "lastActive"
     FROM attempts WHERE child_id = $1`,
    [childId]
  );

  const perPackRes = await query(
    `SELECT p.id AS "packId", p.title, p.emoji, p.accent,
            COUNT(a.id)::int AS attempts,
            COUNT(a.id) FILTER (WHERE a.correct)::int AS stars,
            MAX(a.created_at) AS "lastActive"
     FROM packs p
     LEFT JOIN attempts a ON a.pack_id = p.id AND a.child_id = $1
     GROUP BY p.id
     ORDER BY p.sort_order`,
    [childId]
  );

  const perDayRes = await query(
    `SELECT to_char(d.day, 'YYYY-MM-DD') AS date,
            COUNT(a.id)::int AS attempts,
            COUNT(a.id) FILTER (WHERE a.correct)::int AS stars
     FROM generate_series(CURRENT_DATE - INTERVAL '6 days', CURRENT_DATE, INTERVAL '1 day') AS d(day)
     LEFT JOIN attempts a
       ON a.child_id = $1
      AND a.created_at >= d.day
      AND a.created_at < d.day + INTERVAL '1 day'
     GROUP BY d.day
     ORDER BY d.day`,
    [childId]
  );

  const recentRes = await query(
    `SELECT a.id, a.card_id AS "cardId", c.word, c.image, a.pack_id AS "packId", p.title AS "packTitle",
            a.activity_type AS "activityType", a.correct, a.latency_ms AS "latencyMs", a.created_at AS "createdAt"
     FROM attempts a
     JOIN cards c ON c.id = a.card_id
     JOIN packs p ON p.id = a.pack_id
     WHERE a.child_id = $1
     ORDER BY a.created_at DESC, a.id DESC
     LIMIT 50`,
    [childId]
  );

  return {
    child,
    totals: totalsRes.rows[0],
    perPack: perPackRes.rows,
    perDay: perDayRes.rows,
    recentAttempts: recentRes.rows,
  };
}

// GET /api/teacher/overview — dashboard: one row per child + class totals
router.get('/overview', async (_req, res) => {
  const childRows = await query(`SELECT id FROM children ORDER BY display_name`);
  const children = [];
  for (const row of childRows.rows) {
    const summary = await getChildSummary(row.id);
    children.push({
      id: summary.child.id,
      displayName: summary.child.displayName,
      avatar: summary.child.avatar,
      ...summary.totals,
    });
  }

  const totalsRes = await query(
    `SELECT COUNT(*)::int AS attempts,
            COUNT(*) FILTER (WHERE correct)::int AS stars,
            COUNT(*) FILTER (WHERE created_at >= CURRENT_DATE)::int AS "attemptsToday"
     FROM attempts`
  );
  const countsRes = await query(
    `SELECT (SELECT COUNT(*)::int FROM children) AS children,
            (SELECT COUNT(*)::int FROM packs) AS packs,
            (SELECT COUNT(*)::int FROM cards) AS cards`
  );

  res.json({
    children,
    totals: { ...countsRes.rows[0], ...totalsRes.rows[0] },
    generatedAt: new Date().toISOString(),
  });
});

// GET /api/teacher/children/:childId/report — printable progress report
router.get('/children/:childId/report', async (req, res) => {
  const childId = Number(req.params.childId);
  if (!Number.isInteger(childId)) {
    return res.status(400).json(errorBody('VALIDATION_ERROR', 'Child id must be a number.'));
  }
  const summary = await getChildSummary(childId);
  if (!summary) {
    return res.status(404).json(errorBody('CHILD_NOT_FOUND', 'That child does not exist.'));
  }
  res.json({ ...summary, generatedAt: new Date().toISOString() });
});

export default router;
