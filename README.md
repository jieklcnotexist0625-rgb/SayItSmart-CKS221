# SayIt Smart — Group 16

**CKS221/CSE341 Software Architecture and Design — Assignment 2: Quality-Driven Software Prototype**

A tablet-first Progressive Web Application for children with special educational needs at PPDK.
Children look at a picture, hear the word, and say it out loud; every attempt is recorded, stars are
kept, and the work syncs to a teacher dashboard when the connection returns.

> Look. Listen. Say it!

`main` now contains the **complete team prototype**: all five work packages (WP1–WP5) are merged, so
the child learning loop, pre-loaded audio, offline sync, the activity registry and role-based security
all run together. The original per-member instructions in `docs/handoff/` are kept for history.

## Team and ownership

| Member | GitHub account | Matric | Work package | Quality attribute | Principal artefacts |
| --- | --- | --- | --- | --- | --- |
| **Lim Chin Jiek** (Leader) | `jieklcnotexist0625-rgb` (personal) · `Jacklcdying` (USM) | 24304094 | WP1 + backend foundation + integration | Usability & accessibility | `server/db/*`, `server/app.js`, `server/routes/teacher.js`; `SignIn`, `Packs`, `Play`, `Stars`, `Teacher`, `Report`; shared shell, theme, audio assets; release & integration |
| **Chiew Yee Fan** | `Fake1Doge` | 25100545 | WP2 Performance | Performance (tap → sound under 100 ms) | `client/src/audio/player.js`, `preload.js`, `client/src/lib/trials.js`, latency chip, pre-load hooks in `Packs.jsx` / `Play.jsx` |
| **Gabriel Gan Heng Qing** | `ZeroG-siuu` | 24304331 | WP3 Fault tolerance & offline | Offline resilience | `client/src/offline/*`, `SyncContext`, `SyncPill`, PWA/Workbox config in `vite.config.js`, idempotent `server/routes/attempts.js` |
| **Lim Zhi Ying** | `SannLim11` | 24304721 | WP4 Modularity & extensibility | Modularity | `client/src/activities/registry.js` + `Flashcard`, `Matching`, `ListenChoose`, `TraceWord`; card descriptor in `server/routes/packs.js`; `client/tests/registry.test.js` |
| **Seah Xin Yi** | `xinyi925` | 24304524 | WP5 Security & role-based access | Security | JWT + bcrypt auth (`server/routes/auth.js`, `server/middleware/*`), parent & admin routes/pages, `server/tests/api.test.js` |

> **Commit and PR accounts:** the commit history and pull requests use the GitHub accounts listed above.
> `jieklcnotexist0625-rgb` and `Jacklcdying` are both Lim Chin Jiek; every account belongs to the Group 16
> member named in the same row.

## What the prototype does

**Child (M1–M4)**

- Picture-PIN sign-in — no typing; tap an avatar, then three pictures. A wrong PIN resets gently and
  never locks the child out. Every prompt can be heard aloud (recorded narrator clips + browser voice fallback).
- Three seeded packs × 8 cards with three activity types, rendered from the registry:
  **Animals** (flashcard), **Fruits** (match the word), **Daily Actions** (listen & choose).
  A sixth type, **trace-word**, is added with one component file + one registry line.
- Audio clips are pre-loaded, so a tap plays immediately; the screen shows the measured tap → sound latency.
- "I said it!" awards a star + chime; stars are never revoked. The Stars page shows totals, badges and recent star cards.
- Offline-first PWA: attempts are written to an IndexedDB outbox first, then synced by a queue with an
  idempotency key (`clientAttemptId`); the sync pill shows saved / waiting / offline state and drains on reconnect.
- Installable PWA (service worker precaches the app shell and caches audio).

**Teacher, parent and administrator (M5)**

- Teacher dashboard: class totals and per-child rows (stars, attempts, accuracy, cards practised, last active).
- Printable child report: progress by pack, last 7 days, recent attempts. Dashboard and report call the
  same `getChildSummary()` query, so the numbers always match.
- Parent summary (read-only): only the signed-in parent's linked child.
- Admin overview: accounts and table counts.
- Security: JWT sessions with four roles (`child`, `teacher`, `parent`, `admin`), bcrypt password/PIN
  hashes, and role middleware on every route — enforced by the API, not by hiding links.

**Backend**

- Express REST API + PostgreSQL (hand-written SQL through `pg`), five tables: `users`, `children`,
  `packs`, `cards`, `attempts`.
- `attempts` is append-only: a database trigger rejects any `UPDATE` or `DELETE`.
- `POST /api/attempts` is idempotent via a unique `client_attempt_id`; retries never duplicate a row.
- One JSON error shape for every failure (`{ "error": { "code", "message" } }`).

## Tech stack

React 19 + Vite 7 PWA (`vite-plugin-pwa`, `idb-keyval`) · Node.js + Express 5 · PostgreSQL 18
(embedded for local development, or any Postgres) · JWT (`jsonwebtoken`) + `bcryptjs` · Vitest for client tests.

## Run it (follow this order)

Prerequisites: **Node.js 20+**. You do **not** need to install PostgreSQL — `npm run db:start` runs an
embedded PostgreSQL 18 on port **5433**, and `.env.example` already points to port 5433 by default.

```bash
# Terminal 1 — embedded database (keep this window open)
cd server && npm install && npm run db:start        # PostgreSQL 18 on :5433, creates UTF-8 DB sayit_smart

# Terminal 2 — seed FIRST, then start the API (new terminal so Terminal 1 stays running)
cd server
cp .env.example .env                                # Windows PowerShell: copy .env.example .env
npm run db:seed                                     # drops/creates 5 tables + demo data ("SayIt Smart database seeded.")
npm start                                           # API on http://localhost:4000  (npm run dev for watch mode)

# Terminal 3 — client
cd client && npm install && npm run dev             # http://localhost:5173
```

Then open `http://localhost:4000/api/health` — it must say `"status":"ok"` before anyone signs in.

Production build (with service worker / PWA):

```bash
cd client && npm run build && npm run preview       # http://localhost:4173
```

**Using your own installed PostgreSQL instead of the embedded one?** Create an empty UTF-8 database named
`sayit_smart` first (`schema.sql` creates tables, NOT the database itself), switch `.env` to Option A (port 5432
and your password), then re-run `npm run db:seed`.

### Demo accounts

Children use the avatar buttons on the left; staff, parents and administrators use the **"Grown-ups"**
username/password form on the right.

| Role | Sign in | What you see |
| --- | --- | --- |
| **Child — Aisyah** | Tap **Aisyah** → picture PIN **🍎 ⭐ 🐱** (apple, star, cat) | Pack list → card → star. Danish: 🍌 ☀️ ⚽ (`1-4-5`) · Mei Ling: ⭐ 🍎 ☀️ (`2-0-4`) |
| **Teacher** | `cikgu.siti` / `Teach@123` | Teacher dashboard + printable child report |
| **Parent** | `ibu.aisyah` / `Parent@123` | Read-only "My child" summary — Aisyah only |
| **Administrator** | `admin` / `Admin@123` | Teacher dashboard + Admin overview |

The PIN pad order is 🍎 🍌 ⭐ 🐱 ☀️ ⚽ (indices 0–5); a PIN is three taps in order.

## How to use (walkthrough)

**1. Child — complete a card**

1. Open `http://localhost:4173` (or `:5173` in dev). On **"Who is learning today?"** tap **Aisyah**.
2. Tap **🍎**, then **⭐**, then **🐱** on the picture pad — the app signs in and lands on the pack list.
3. Pick a pack: **Animals** (flashcard), **Fruits** (match the word) or **Daily Actions** (listen & choose).
4. On a flashcard, tap the picture to hear the word. Use **Replay** or **Slow** as often as needed, then tap
   **"I said it!"** — a star burst + chime plays, the star count in the header goes up, and the next card loads.
5. Open **My stars** to see total stars, badges and the recent star cards. **Switch** signs out.

**2. Offline demo (production build on `http://localhost:4173`)**

1. Sign in as Aisyah and wait until the header pill says **✅ All saved** (service worker installed).
2. Press F12 → **Network** → set **Offline**, then reload the page — the app still loads from cache and the
   pack list still appears.
3. Complete a card while offline: the pill changes to **📴 Offline · 1 waiting** and the attempt is stored in
   IndexedDB (`sayit-smart` database → `keyval` store → key `outbox:1`).
4. Set Network back to **Online** — the pill drains to **✅ All saved**; the same attempt now appears in
   PostgreSQL and in the teacher report, with no duplicates.

**3. Teacher — dashboard and printable report**

1. Sign out (**Switch** / **Sign out**), then use the **Grown-ups** form: `cikgu.siti` / `Teach@123`.
2. The **Teacher dashboard** shows class totals and one row per child (stars, attempts, accuracy, cards
   practised, last active). Click **Open report** on a child to see the printable report (progress by pack,
   last 7 days, recent attempts) and use **🖨️ Print report** for the browser print dialog.

**4. Parent and administrator**

- Parent `ibu.aisyah` / `Parent@123` lands on **My child** — a read-only summary of Aisyah only.
- Administrator `admin` / `Admin@123` sees the teacher dashboard plus the **Admin** page (accounts and table counts).
- Trying to open another role's page or API endpoint returns **403 FORBIDDEN** — the API enforces it, not the UI.

**5. Install as an app (optional)**

On `http://localhost:4173` (desktop Chrome/Edge) or an HTTPS link, use the browser's **Install app / Add to
Home screen** button. On a phone see *Using it on a phone or tablet* above.

### Tests

```bash
cd client && npm test        # Vitest: registry contract + offline queue (13 tests)
cd server && npm test        # API security/role matrix suite (54 checks; needs DB seeded + API running)
```

Tip: run the API with `npm start` (not `npm run dev`) while running `server` tests — `node --watch`
restarts the server mid-test.

### Using it on a phone or tablet (same Wi-Fi)

```bash
cd client && npm run build && npm run preview -- --host
```

Open `http://<PC-Wi-Fi-IP>:4173` on the phone (find the IPv4 with `ipconfig`). Allow Node.js through
Windows Firewall on the current network profile. Private-LAN origins (`10.x`, `192.168.x`, `172.16–31.x`)
are accepted by the API's CORS check, so no `.env` edit is needed; add any other origin to
`CLIENT_ORIGIN` in `server/.env`.

The service worker (offline mode / "Install app") needs HTTPS or localhost: on Android use
`adb reverse tcp:4173 tcp:4173` and open `http://localhost:4173`, or use a quick tunnel
(`cloudflared tunnel --url http://localhost:4173` — `*.trycloudflare.com` origins are allowed).

## Quality attributes and evidence

Every claim in the submission document is backed by a file in `evidence/` and a segment of the demo video.

| WP | Attribute | Mechanism | Evidence | Video |
| --- | --- | --- | --- | --- |
| WP1 | Usability & accessibility | One action per screen, 96 px touch targets, spoken prompts, no timers, gentle wrong-PIN handling | `evidence/wp1-usability/axe-report.md` (axe-core: 0 violations), `lighthouse.png` (Lighthouse Accessibility 100/100), `targets.png` ("I said it!" button 727.22 × 96 px), `checklist.md`, `evidence/screens/01…08*.png` | 0:00–2:00 |
| WP2 | Performance (target under 100 ms) | All clips pre-loaded into an `Audio` map; tap → sound measured with `performance.mark`; 50 trials recorded | `evidence/wp2-performance/summary.md` (median 1.3 ms, p95 1.56 ms, 50 trials), `trials.csv`, `trace.png` | 2:00–3:30 |
| WP3 | Fault tolerance & offline resilience | IndexedDB outbox + sync queue, idempotency key, append-only `attempts`, PWA service worker | `evidence/wp3-offline/rowcounts.md` (9 → 9 → 13, +4 rows, 0 duplicates), `indexeddb.png`, `queue-drain.log`, `db-checks.txt`, `test-run.txt` | 3:30–5:00 |
| WP4 | Modularity & extensibility | Activity registry: a new type is new files + one registry line; player renders any descriptor | `evidence/wp4-modularity/pr-diff.txt` (`TraceWord.jsx` + 2 lines in `registry.js`), `sixth-type-card.md`, `test-run.txt` (5/5) | 5:00–6:30 |
| WP5 | Security & role-based access | JWT + bcrypt, four roles, middleware on every route, parent scoping | `evidence/wp5-security/403.png`, `parent-scope.png`, `role-matrix.md` (9 endpoints × 4 roles), `auth-tests.txt` (54/54) | 6:30–7:30 |

## Repository layout

```
SayItSmart-CKS221/
├── client/                       React + Vite PWA
│   ├── public/audio/             24 word clips + narrator/ prompt clips + chime.wav
│   ├── public/icons/             PWA icons (192, 512, maskable)
│   ├── src/
│   │   ├── activities/           registry.js + ActivityRenderer + Flashcard, Matching, ListenChoose, TraceWord
│   │   ├── audio/                player.js (pre-loaded playback + latency marks), preload.js
│   │   ├── offline/              db.js (IndexedDB store), queue.js (outbox), sync.js
│   │   ├── api/client.js         fetch wrapper + ApiError
│   │   ├── components/           Brand, ChildHeader, AdultHeader, StarBurst, SyncPill, ProtectedRoute
│   │   ├── context/              AuthContext.jsx, SyncContext.jsx
│   │   ├── lib/                  speech.js (spoken prompts), trials.js (latency trials), format.js, data.js
│   │   ├── pages/                SignIn, Packs, Play, Stars, Teacher, Report, Parent, Admin
│   │   └── styles/               theme.css, child.css
│   ├── tests/                    registry.test.js, queue.test.js, trials.mjs
│   └── vite.config.js            React + VitePWA (Workbox precache, audio CacheFirst, /api NetworkOnly)
├── server/                       Express API + PostgreSQL
│   ├── app.js, server.js         routers, CORS, JSON error shape, health
│   ├── db/                       pool.js, schema.sql, seed.js, embedded.js
│   ├── lib/errors.js             one JSON error shape
│   ├── middleware/               auth.js (JWT), requireRole.js
│   ├── routes/                   auth.js, packs.js, attempts.js, teacher.js, parent.js, admin.js
│   ├── tests/                    api.test.js (security/role matrix), db.test.js (append-only + idempotency)
│   └── .env.example
├── evidence/                     wp1-usability, wp2-performance, wp3-offline, wp4-modularity, wp5-security, screens
├── docs/handoff/                 original work-package handoff notes, leader checklist, git playbook
├── scripts/                      make_audio.py, make_narrator.py, make_chime.py, make_icons.py
└── .gitignore
```

### Database (5 tables — `server/db/schema.sql`)

`users` (accounts + roles) · `children` (profile, avatar, `pin_hash`, `parent_user_id`) · `packs` ·
`cards` (`activity_type`, `meta` jsonb) · `attempts` (`client_attempt_id` UNIQUE = the idempotency key,
append-only trigger refusing `UPDATE`/`DELETE`).

## Optional: deploy online

- **Client (Vercel):** Root Directory `client`, build `npm run build`, output `dist`; add an SPA rewrite
  `{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }` so deep links work on refresh.
- **API (Render) + PostgreSQL (Neon):** Root Directory `server`, start `npm start`; set `DATABASE_URL`
  (Neon connection string), `JWT_SECRET`, `CLIENT_ORIGIN=https://<your-app>.vercel.app`. Seed once from
  your PC with `DATABASE_URL` pointed at Neon (`npm run db:seed`), or proxy `/api/*` through Vercel to the API.

## Common errors and fixes (things we actually hit)

| Symptom | Cause | Fix |
| --- | --- | --- |
| `Error [ERR_MODULE_NOT_FOUND]: Cannot find package 'dotenv'` when running `npm run db:start` / `db:seed` / `dev` | Fresh clone — `npm install` was never run in `server/` (or `client/`) | `cd server && npm install`, then `cd ..\client && npm install` |
| `Seed failed: ... connect ECONNREFUSED 127.0.0.1:5432` (or API returns `500` on `/api/auth/children`) | `server/.env` is missing, so the code falls back to port **5432**; the embedded database runs on **5433** (or `db:start` is not running) | Make sure Terminal 1 is running `npm run db:start`; in `server/` run `copy .env.example .env` (PowerShell: `Copy-Item .env.example .env`), then `npm run db:seed` and restart the API |
| `npm run db:seed` / login works on PC, but phone gets **"Origin is not allowed by CORS"** on sign-in | The phone's origin (`http://<PC-IP>:4173`) was not in the CORS allowlist | Private-LAN and `*.trycloudflare.com` origins are now allowed in `server/app.js`; for any other origin add it to `CLIENT_ORIGIN` in `server/.env` and **restart the API** |
| Phone shows `http://<PC-IP>:4173` loading forever | Windows Firewall blocks inbound port 4173 because the Wi-Fi profile is **Public**, or the university Wi-Fi has **client isolation** | Run as Administrator: `New-NetFirewallRule -DisplayName "SayIt 4173" -Direction Inbound -Protocol TCP -LocalPort 4173 -Action Allow -Profile Any`; if still blocked use a phone hotspot, `adb reverse tcp:4173 tcp:4173` (Android), or `cloudflared tunnel --url http://localhost:4173` |
| Phone opens the site but offline / "Install app" does not work | Service workers require HTTPS or `localhost`; plain `http://<LAN-IP>` is not a secure context | Use `http://localhost:4173` via `adb reverse` (Android), or an HTTPS tunnel such as Cloudflare quick tunnel |
| `git pull` says "Your local changes would be overwritten" or seems to do nothing | `npm install` rewrote `client/package-lock.json` / `server/package-lock.json` on your machine | `git restore client/package-lock.json server/package-lock.json`, then `git pull --ff-only origin main` |
| `npm test` in `server/` fails with `ECONNRESET` / "fetch failed" mid-run | The API was started with `npm run dev` (`node --watch`), which restarts the server while the test writes files | Stop it and run `npm start` while running the API tests |
| After pulling teammates' changes the app misbehaves or a package is missing | New dependencies or new DB schema were pulled | Run `npm install` in `client/` and `server/`, run `npm run db:seed` if `schema.sql`/`seed.js` changed, and restart both dev servers |
| Demo browser stuck on 404/401 after switching accounts or branches | Old token in `localStorage` key `sayit.session` | DevTools → Console → `localStorage.clear()`, reload; or use one Incognito window per account |
| `Seed error: character ... has no equivalent in encoding "WIN1252"` | The database was created with the Windows code page | Use `npm run db:start` (creates a UTF-8 database) or recreate the database as UTF-8 |

## Other notes

- **Reset demo data:** `cd server && npm run db:seed` (drops and recreates all tables, so stars/attempts go back to zero).
- **Windows + Application Control:** `client/package.json` overrides Rollup with `@rollup/wasm-node`
  because the native `rollup-win32-x64-msvc.node` may be blocked; keep the `overrides` block.
- **Audio assets** are committed: 24 word clips (`scripts/make_audio.py`), 14 narrator prompt clips
  (`scripts/make_narrator.py`, edge-tts `en-US-AnaNeural`), the chime and the PWA icons.
- **Do not commit** `server/.env`, `node_modules/`, `dist/`, `server/.pgdata/`.
