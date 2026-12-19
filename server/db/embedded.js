// Dev helper for machines without a PostgreSQL install:
// runs a real PostgreSQL server on port 5433 with its data kept in server/.pgdata.
// Usage: npm run db:start   (leave it running; Ctrl+C stops it)
import 'dotenv/config';
import EmbeddedPostgres from 'embedded-postgres';
import pgLib from 'pg';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PGPORT || 5433);
const DB_NAME = process.env.PGDATABASE || 'sayit_smart';
const dataDir = path.join(__dirname, '..', '.pgdata');

const pg = new EmbeddedPostgres({
  databaseDir: dataDir,
  user: 'postgres',
  password: 'postgres',
  port: PORT,
  persistent: true,
});

if (!fs.existsSync(path.join(dataDir, 'PG_VERSION'))) {
  console.log('[db] first run: initialising data directory…');
  await pg.initialise();
}

try {
  await pg.start();
} catch (err) {
  console.error('[db] could not start PostgreSQL:', err.message);
  process.exit(1);
}

// The database must be UTF-8 so card emoji survive; a fresh cluster defaults to the OS code page.
const admin = new pgLib.Client({
  connectionString: `postgres://postgres:postgres@localhost:${PORT}/postgres`,
});
await admin.connect();
const enc = await admin.query(
  `SELECT pg_encoding_to_char(encoding) AS enc FROM pg_database WHERE datname = $1`,
  [DB_NAME]
);
if (enc.rows.length === 0) {
  await admin.query(`CREATE DATABASE "${DB_NAME}" WITH ENCODING 'UTF8' TEMPLATE template0`);
  console.log(`[db] created database "${DB_NAME}" (UTF8)`);
} else if (enc.rows[0].enc !== 'UTF8') {
  await admin.query(`DROP DATABASE "${DB_NAME}"`);
  await admin.query(`CREATE DATABASE "${DB_NAME}" WITH ENCODING 'UTF8' TEMPLATE template0`);
  console.log(`[db] recreated "${DB_NAME}" as UTF8`);
} else {
  console.log(`[db] database "${DB_NAME}" already exists`);
}
await admin.end();

console.log(`[db] embedded PostgreSQL running on postgres://postgres:postgres@localhost:${PORT}/${DB_NAME}`);
console.log('[db] leave this window open; Ctrl+C stops the database.');

const stop = async () => {
  try {
    await pg.stop();
  } catch {
    /* already stopped */
  }
  process.exit(0);
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);

setInterval(() => {}, 1 << 30);
