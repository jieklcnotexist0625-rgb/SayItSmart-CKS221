# WP3 — Fault tolerance & offline resilience — Gabriel Gan Heng Qing

> **Historical:** this work package is complete and merged into `main` — see the top-level [`README.md`](../../README.md) for the finished prototype.


**You own:** the wifi drops mid-session and nothing is lost. The child keeps working; the records
arrive later, exactly once.
**Branch:** `wp3-offline` (from `main`).
**Video segment:** 3:30–5:00 in the group video.

## What you build

| File | Action | What it does |
| --- | --- | --- |
| `client/vite.config.js` | **edit** | Add `vite-plugin-pwa` (`registerType: 'autoUpdate'`, manifest name/theme `#0E7C6B`/background `#FFF6E5`, icons in `public/icons/`, `globPatterns` incl. `mp3`, `navigateFallback: '/index.html'`), audio runtime caching `CacheFirst` (`sayit-audio`), **`/api/*` → `NetworkOnly`** (the outbox owns offline, not the SW) |
| `client/src/offline/db.js` | **create** | `idb-keyval` store `sayit-smart`; `getValue/setValue`, `cacheGet/cacheSet`, `outboxKey(childId)`, `readOutbox(childId)`, `writeOutbox(childId, list)` — one outbox **per child** so two children on one tablet never sync each other's records |
| `client/src/offline/queue.js` | **create** | Pure queue core `createAttemptQueue({read, write, send, onDrop})`: `enqueue` writes before any network call; `flush` posts in order, removes on `201`/`200 duplicate`, stops on network/5xx/401, drops only permanent `4xx`; concurrent `flush` shares one run. No React, no browser globals → unit-testable |
| `client/src/offline/sync.js` | **create** | `createQueueForChild(childId)` wiring the outbox to `POST /api/attempts` |
| `client/src/context/SyncContext.jsx` | **create** | `online`, `outbox`, `pending`, `pendingStars`, `syncing`, `revision`, `flush()`, `recordAttempt({card, packId, correct, latencyMs})`; `online`/`offline` listeners, retry every 15 s while something is waiting, drains on reconnect |
| `client/src/components/SyncPill.jsx` | **create** | Status pill: `📴 Offline · N waiting` / `🔄 Sending…` / `⏳ N waiting to send` / `✅ All saved` (tap to retry) |
| `client/src/lib/data.js` | **create** | Read-through helpers `fetchPacks()`, `fetchCards(packId)`, `fetchMySummary()` — try API, cache on success, fall back to the IndexedDB cache when offline |
| `client/src/main.jsx` | **edit** | Wrap `<App />` in `<SyncProvider>` (inside `AuthProvider`); register the SW |
| `client/src/components/ChildHeader.jsx` | **edit** | Render `<SyncPill />` on the right |
| `client/src/pages/Play.jsx` | **edit** | Replace the skeleton direct `POST` with `recordAttempt(...)` **before** showing the star (durable first, upload in the background); use `fetchCards` cache fallback; show the offline notice |
| `client/src/pages/Packs.jsx` | **edit** | Use `fetchPacks()` / `fetchMySummary()`, show `fromCache` notice and `serverStars + pendingStars` |
| `client/src/pages/Stars.jsx` | **edit** | Total = server stars + `pendingStars`; merge waiting outbox cards into “My star cards”; `fromCache` notice; refresh on `revision` |
| `client/src/pages/SignIn.jsx` | **edit** (small) | Cache the `/api/auth/children` list with `cacheSet('children', …)` and fall back to it offline |
| `server/routes/attempts.js` | **edit** | Replace the skeleton with the idempotent version: validate `clientAttemptId` (`8–64` chars `[A-Za-z0-9-]`), `INSERT … ON CONFLICT (client_attempt_id) DO NOTHING RETURNING id`; `201 {duplicate:false}` new, `200 {duplicate:true}` same child retry, `409 IDEMPOTENCY_KEY_REUSED` if another child reuses the key; child id **only** from the session; keep `GET /mine` |
| `client/tests/queue.test.js` | **create** | 8–9 Vitest cases (see below) |
| `server/tests/db.test.js` | **create** | Proves duplicate key → one row, and the append-only trigger refuses UPDATE/DELETE |

Install: `cd client && npm install vite-plugin-pwa idb-keyval && npm i -D vitest` (add `"test": "vitest run"` to `client/package.json`).
Server: no new packages.

The table already has what the server side needs (the leader's `server/db/schema.sql`):
`client_attempt_id TEXT NOT NULL UNIQUE`, and trigger `attempts_no_update_delete`. Do not edit the schema.

## Tests you should have green

`client/tests/queue.test.js` — enqueue is local-only; duplicate enqueue ignored; flush sends in
order and empties; `duplicate:true` counts as delivered; network failure keeps everything and
resumes later; 5xx stops without dropping; permanent 4xx is dropped and the rest continues;
two concurrent flushes run once.

`server/tests/db.test.js` — run with `node tests/db.test.js` (uses `DATABASE_URL` from `server/.env`).

## Evidence to upload — `evidence/wp3-offline/`

| File | Content |
| --- | --- |
| `indexeddb.png` | DevTools → Application → IndexedDB → `sayit-smart` → key `outbox:1` with 3 attempts while offline (address bar visible) |
| `queue-drain.log` | Console output when back online (`[SayIt sync] queue drained: 3 sent, 0 duplicate(s), 0 remaining`) or the API terminal showing the three `POST /api/attempts -> 201` lines |
| `rowcounts.md` | Before/after table: `SELECT count(*) FROM attempts WHERE child_id = 1;` before going offline, while offline, after reconnect (e.g. 11 → 11 → 14), plus a line saying no duplicates |
| `db-checks.txt` | Output of `node tests/db.test.js` |
| `test-run.txt` | Output of `npm test` in `client/` |

## Video segment 3:30–5:00

Network → **Offline**; complete three cards (star appears each time); DevTools → Application →
IndexedDB shows the three attempts; reload the page (still offline — the app loads from the service
worker and the pack renders from cache); switch back to **Online**; watch the pill drain to “All
saved”; run the SQL count and show the three new rows. Say the before and after numbers.

## Definition of done

- [ ] Three cards completed offline, page reloaded, back online → **exactly three** new rows, no duplicates
- [ ] Re-posting the same key never adds a second row (test proves it)
- [ ] `GET /api/attempts` has no PUT/DELETE route; the database trigger refuses UPDATE/DELETE
- [ ] `npm test` in `client/` passes; `node tests/db.test.js` in `server/` passes
- [ ] Evidence files above uploaded; video segment recorded; PR `wp3-offline` → `main`

## Do not touch

`server/db/schema.sql`, `server/routes/teacher.js`, `SignIn.jsx` beyond the cache lines,
`ActivityRenderer.jsx` (WP4), the audio pre-loading in `Packs.jsx` (WP2). If WP2 merged first,
rebase and keep both changes in `Packs.jsx` / `Play.jsx`.
