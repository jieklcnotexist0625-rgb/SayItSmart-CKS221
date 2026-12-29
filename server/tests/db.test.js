import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { query } from '../db/pool.js';

async function run() {
  const childRes = await query('SELECT id FROM children ORDER BY id LIMIT 1');
  const cardRes = await query('SELECT id, pack_id, activity_type FROM cards ORDER BY id LIMIT 1');
  assert.ok(childRes.rows[0], 'Expected at least one seeded child');
  assert.ok(cardRes.rows[0], 'Expected at least one seeded card');

  const childId = childRes.rows[0].id;
  const card = cardRes.rows[0];
  const key = `dbtest-${crypto.randomUUID()}`;

  const first = await query(
    `INSERT INTO attempts (client_attempt_id, child_id, card_id, pack_id, activity_type, correct, latency_ms)
     VALUES ($1, $2, $3, $4, $5, true, 42)
     ON CONFLICT (client_attempt_id) DO NOTHING
     RETURNING id`,
    [key, childId, card.id, card.pack_id, card.activity_type]
  );
  assert.equal(first.rowCount, 1, 'First insert should create 1 row');

  const second = await query(
    `INSERT INTO attempts (client_attempt_id, child_id, card_id, pack_id, activity_type, correct, latency_ms)
     VALUES ($1, $2, $3, $4, $5, true, 42)
     ON CONFLICT (client_attempt_id) DO NOTHING
     RETURNING id`,
    [key, childId, card.id, card.pack_id, card.activity_type]
  );
  assert.equal(second.rowCount, 0, 'Duplicate client_attempt_id should insert 0 rows');

  const countRes = await query(
    'SELECT COUNT(*)::int AS cnt FROM attempts WHERE client_attempt_id = $1',
    [key]
  );
  assert.equal(countRes.rows[0].cnt, 1, 'Exactly 1 row should exist for duplicate key');
  console.log('PASS: duplicate client_attempt_id leaves 1 row');

  await assert.rejects(
    () => query('UPDATE attempts SET correct = false WHERE client_attempt_id = $1', [key]),
    /append-only|update|delete|not allowed/i,
    'Append-only trigger should refuse UPDATE'
  );
  console.log('PASS: append-only trigger refuses UPDATE');

  await assert.rejects(
    () => query('DELETE FROM attempts WHERE client_attempt_id = $1', [key]),
    /append-only|update|delete|not allowed/i,
    'Append-only trigger should refuse DELETE'
  );
  console.log('PASS: append-only trigger refuses DELETE');

  process.exit(0);
}

run().catch((err) => {
  console.error('FAIL:', err);
  process.exit(1);
});