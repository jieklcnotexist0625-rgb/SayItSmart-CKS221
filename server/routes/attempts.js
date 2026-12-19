// Attempts — SKELETON placeholder, owner: Gabriel Gan (WP3, branch wp3-offline).
// Baseline only: a plain INSERT with a server-generated id, and a totals query for the stars page.
// Replace with the idempotent version: client sends `clientAttemptId`, server does
// INSERT ... ON CONFLICT (client_attempt_id) DO NOTHING and returns 201 new / 200 duplicate /
// 409 when another child reuses the key. The table already has the UNIQUE key and the
// append-only trigger (see db/schema.sql).
import { Router } from 'express';
import { query } from '../db/pool.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';
import { errorBody } from '../lib/errors.js';

const router = Router();
router.use(authenticate);

// POST /api/attempts — child only. Child id comes from the session, never from the body.
router.post('/', requireRole('child'), async (req, res) => {
  const { cardId, correct, latencyMs } = req.body ?? {};
  if (!Number.isInteger(cardId)) {
    return res.status(400).json(errorBody('VALIDATION_ERROR', 'cardId must be an integer.'));
  }
  if (correct !== undefined && typeof correct !== 'boolean') {
    return res.status(400).json(errorBody('VALIDATION_ERROR', 'correct must be true or false.'));
  }

  const card = await query(`SELECT id, pack_id, activity_type FROM cards WHERE id = $1`, [cardId]);
  if (!card.rows[0]) {
    return res.status(404).json(errorBody('CARD_NOT_FOUND', 'That card does not exist.'));
  }

  const inserted = await query(
    `INSERT INTO attempts (client_attempt_id, child_id, card_id, pack_id, activity_type, correct, latency_ms)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id, created_at`,
    [
      `skeleton-${crypto.randomUUID()}`,
      req.user.childId,
      card.rows[0].id,
      card.rows[0].pack_id,
      card.rows[0].activity_type,
      correct ?? true,
      Number.isFinite(latencyMs) ? Math.round(latencyMs) : null,
    ]
  );
  return res.status(201).json({
    attempt: { id: Number(inserted.rows[0].id), createdAt: inserted.rows[0].created_at },
  });
});

// GET /api/attempts/mine — the child's own stars and recent attempts.
router.get('/mine', requireRole('child'), async (req, res) => {
  const childId = req.user.childId;
  const totals = await query(
    `SELECT COUNT(*)::int AS attempts, COUNT(*) FILTER (WHERE correct)::int AS stars,
            MAX(created_at) AS "lastActive"
     FROM attempts WHERE child_id = $1`,
    [childId]
  );
  const recent = await query(
    `SELECT a.id, a.card_id AS "cardId", c.word, c.image, a.pack_id AS "packId", p.title AS "packTitle",
            a.activity_type AS "activityType", a.correct, a.latency_ms AS "latencyMs", a.created_at AS "createdAt"
     FROM attempts a JOIN cards c ON c.id = a.card_id JOIN packs p ON p.id = a.pack_id
     WHERE a.child_id = $1 ORDER BY a.created_at DESC, a.id DESC LIMIT 50`,
    [childId]
  );
  res.json({ totals: totals.rows[0], recent: recent.rows });
});

export default router;
