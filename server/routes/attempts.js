import { Router } from 'express';
import { query } from '../db/pool.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';
import { errorBody } from '../lib/errors.js';

const router = Router();
router.use(authenticate);

const CLIENT_ATTEMPT_ID_RE = /^[A-Za-z0-9-]{8,64}$/;

// POST /api/attempts — child only. Idempotent via clientAttemptId.
router.post('/', requireRole('child'), async (req, res) => {
  const { clientAttemptId, cardId, correct, latencyMs } = req.body ?? {};

  if (typeof clientAttemptId !== 'string' || !CLIENT_ATTEMPT_ID_RE.test(clientAttemptId)) {
    return res
      .status(400)
      .json(errorBody('VALIDATION_ERROR', 'clientAttemptId must be 8-64 chars [A-Za-z0-9-].'));
  }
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

  const childId = req.user.childId;
  const inserted = await query(
    `INSERT INTO attempts (client_attempt_id, child_id, card_id, pack_id, activity_type, correct, latency_ms)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     ON CONFLICT (client_attempt_id) DO NOTHING
     RETURNING id, created_at`,
    [
      clientAttemptId,
      childId,
      card.rows[0].id,
      card.rows[0].pack_id,
      card.rows[0].activity_type,
      correct ?? true,
      Number.isFinite(latencyMs) ? Math.round(latencyMs) : null,
    ]
  );

  if (inserted.rows[0]) {
    return res.status(201).json({
      duplicate: false,
      attempt: { id: Number(inserted.rows[0].id), createdAt: inserted.rows[0].created_at },
    });
  }

  const existing = await query(
    `SELECT id, child_id, created_at FROM attempts WHERE client_attempt_id = $1`,
    [clientAttemptId]
  );
  if (!existing.rows[0]) {
    return res.status(500).json(errorBody('INTERNAL_ERROR', 'Failed to resolve attempt conflict.'));
  }
  if (existing.rows[0].child_id !== childId) {
    return res
      .status(409)
      .json(errorBody('IDEMPOTENCY_KEY_REUSED', 'This clientAttemptId belongs to another child.'));
  }

  return res.status(200).json({
    duplicate: true,
    attempt: { id: Number(existing.rows[0].id), createdAt: existing.rows[0].created_at },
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