// Dev helper for machines without PostgreSQL installed (Windows-friendly):
// runs a real PostgreSQL 18 server on port 5433 with its data kept in server/.pgdata.
//   npm run db:start     (leave it running; Ctrl+C stops it)
// The database is created as UTF-8 so card emoji survive on Windows (a fresh cluster
// otherwise defaults to the WIN1252 code page).
import 'dotenv/config';
import EmbeddedPostgres from 'embedded-postgres';
import pg from 'pg';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PGPORT || 5433);
const DB_NAME = process.env.PGDATABASE || 'sayit_smart';
const dataDir = path.join(__dirname, '..', '.pgdata');

const server = new EmbeddedPostgres({
  databaseDir: dataDir,
  user: 'postgres',
  password: 'postgres',
  port: PORT,
  persistent: true,
});

if (!fs.existsSync(path.join(dataDir, 'PG_VERSION'))) {
  console.log('[db] first run: initialising data directory…');
  await server.initialise();
}

try {
  await server.start();
} catch (err) {
  console.error('[db] could not start PostgreSQL:', err.message);
  process.exit(1);
}

// Create / repair the database with UTF-8 encoding.
const admin = new pg.Client({ connectionString: `postgres://postgres:postgres@localhost:${PORT}/postgres` });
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
    await server.stop();
  } catch {
    /* already stopped */
  }
  process.exit(0);
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);

setInterval(() => {}, 1 << 30);
