// Content library — SKELETON placeholder, owner: Lim Zhi Ying (WP4, branch wp4-modularity).
// Returns the seeded packs and the card descriptors. You own this endpoint's activityType
// contract: keep { id, packId, word, image, audioFile, activityType, meta } in step with the
// client activity registry you build.
import { Router } from 'express';
import { query } from '../db/pool.js';
import { authenticate } from '../middleware/auth.js';
import { errorBody } from '../lib/errors.js';

const router = Router();
router.use(authenticate);

// GET /api/packs
router.get('/', async (_req, res) => {
  const { rows } = await query(
    `SELECT p.id, p.slug, p.title, p.subtitle, p.emoji, p.accent,
            COUNT(c.id)::int AS "cardCount",
            COALESCE(array_agg(DISTINCT c.activity_type) FILTER (WHERE c.id IS NOT NULL), '{}') AS "activityTypes"
     FROM packs p
     LEFT JOIN cards c ON c.pack_id = p.id
     GROUP BY p.id
     ORDER BY p.sort_order`
  );
  res.json({ packs: rows });
});

// GET /api/packs/:id/cards
router.get('/:id/cards', async (req, res) => {
  const packId = Number(req.params.id);
  if (!Number.isInteger(packId)) {
    return res.status(400).json(errorBody('VALIDATION_ERROR', 'Pack id must be a number.'));
  }
  const pack = await query(`SELECT id, title, emoji, accent FROM packs WHERE id = $1`, [packId]);
  if (!pack.rows[0]) {
    return res.status(404).json(errorBody('PACK_NOT_FOUND', 'That activity pack does not exist.'));
  }
  const { rows } = await query(
    `SELECT id, pack_id AS "packId", word, image, audio_file AS "audioFile",
            activity_type AS "activityType", sort_order AS "sortOrder", meta
     FROM cards WHERE pack_id = $1 ORDER BY sort_order`,
    [packId]
  );
  res.json({ pack: pack.rows[0], cards: rows });
});

export default router;
