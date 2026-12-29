// SayIt Smart API — Express app (M5). Owner: Lim Chin Jiek (integration + skeleton).
// Mounts the routers and holds the single JSON error shape.
//
// WP5 (Seah Xin Yi) adds the parent + admin routers here once they exist:
//   import parentRoutes from './routes/parent.js';  app.use('/api/parent', parentRoutes);
//   import adminRoutes  from './routes/admin.js';   app.use('/api/admin',  adminRoutes);
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.js';
import packRoutes from './routes/packs.js';
import attemptRoutes from './routes/attempts.js';
import teacherRoutes from './routes/teacher.js';
import { query } from './db/pool.js';
import { errorBody } from './lib/errors.js';
import parentRoutes from './routes/parent.js';
import adminRoutes from './routes/admin.js';

const app = express();

// CORS: the configured client origin(s) plus any localhost port used by Vite.
const extraOrigins = (process.env.CLIENT_ORIGIN || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);
const isLocalhost = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
// Private-network origins (phones/tablets on the same Wi-Fi or hotspot) and temporary
// Cloudflare quick tunnels — handy for the phone demo without editing CLIENT_ORIGIN each time.
const isPrivateLan =
  /^https?:\/\/(10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3})(:\d+)?$/;
const isQuickTunnel = /^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/;

app.use(
  cors({
    origin(origin, callback) {
      if (
        !origin ||
        isLocalhost.test(origin) ||
        isPrivateLan.test(origin) ||
        isQuickTunnel.test(origin) ||
        extraOrigins.includes(origin)
      ) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
  })
);

app.use(express.json({ limit: '100kb' }));

// Minimal request log: the terminal shows logins and attempts arriving during the demo.
app.use((req, res, next) => {
  const startedAt = Date.now();
  res.on('finish', () => {
    console.log(`${req.method} ${req.originalUrl} -> ${res.statusCode} (${Date.now() - startedAt} ms)`);
  });
  next();
});

app.get('/api/health', async (_req, res) => {
  try {
    await query('SELECT 1');
    res.json({ status: 'ok', database: 'up', time: new Date().toISOString() });
  } catch {
    res.status(503).json(errorBody('DATABASE_DOWN', 'The API is up but the database is unreachable.'));
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/packs', packRoutes);
app.use('/api/attempts', attemptRoutes);
app.use('/api/teacher', teacherRoutes);
app.use('/api/parent', parentRoutes);
app.use('/api/admin', adminRoutes);

// Unknown route -> same JSON shape as everything else.
app.use((req, res) => {
  res.status(404).json(errorBody('NOT_FOUND', `No route for ${req.method} ${req.path}.`));
});

// Central error handler: malformed JSON, CORS refusals and unexpected failures all use one shape.
app.use((err, _req, res, _next) => {
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json(errorBody('BAD_REQUEST', 'Request body is not valid JSON.'));
  }
  if (err?.message === 'Not allowed by CORS') {
    return res.status(403).json(errorBody('CORS_BLOCKED', 'Origin is not allowed by CORS.'));
  }
  console.error('[error]', err);
  return res.status(500).json(errorBody('INTERNAL_ERROR', 'Something went wrong on the server.'));
});

export default app;
