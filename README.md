# SayIt Smart — `main` (Lim Chin Jiek: WP1 + skeleton)

**CKS221/CSE341 Software Architecture and Design — Assignment 2, Group 16**

This branch is **Lim Chin Jiek's part only** (leader: integration, usability & accessibility, and
the backend files he owns). It is a running skeleton: the WP1 child screens work end to end, and the
other four work packages are clearly marked placeholders that their owners replace on their own
branches. The full team build is the sum of the PRs listed in `docs/handoff/README.md`.

> Look. Listen. Say it!

## What is in `main`

| Area | Files | Owner |
| --- | --- | --- |
| Database: 5 tables, append-only trigger, seed (3 packs × 8 cards, 3 children, 4 demo accounts) | `server/db/pool.js`, `schema.sql`, `seed.js`, `embedded.js` | Lim Chin Jiek |
| API app: routers, CORS, JSON error shape, health | `server/app.js`, `server/server.js`, `server/lib/errors.js` | Lim Chin Jiek |
| Teacher dashboard + printable report (one shared `getChildSummary` query) | `server/routes/teacher.js`, `client/src/pages/Teacher.jsx`, `Report.jsx` | Lim Chin Jiek |
| WP1 child screens: picture-PIN sign-in, pack list, card screen, stars | `client/src/pages/SignIn.jsx`, `Packs.jsx`, `Play.jsx`, `Stars.jsx` | Lim Chin Jiek |
| Theme + child stylesheet (Sunny Classroom, 96 px targets) | `client/src/styles/theme.css`, `child.css` | Lim Chin Jiek |
| Shared shell: routing, auth context, header, reward overlay, 403/404 | `client/src/App.jsx`, `context/AuthContext.jsx`, `components/*`, `api/client.js`, `lib/speech.js`, `lib/format.js` | Lim Chin Jiek |
| Content assets: 24 word clips + 14 narrator prompt clips + chime, PWA icons, generator scripts | `client/public/audio/*`, `client/public/audio/narrator/*`, `client/public/icons/*`, `scripts/make_*.py` | Lim Chin Jiek |
| WP1 evidence | `evidence/wp1-usability/*`, `evidence/screens/*` | Lim Chin Jiek |

### Placeholders waiting for their owners (do not mistake them for finished work)

| File | Placeholder for | Owner | Handoff |
| --- | --- | --- | --- |
| `server/routes/auth.js`, `server/middleware/auth.js`, `requireRole.js` | `skeleton-<id>` token login → replace with JWT + bcrypt + role claim | Seah Xin Yi (WP5) | [WP5](docs/handoff/WP5_seah_xin_yi.md) |
| `server/routes/attempts.js` | plain INSERT → replace with idempotent `clientAttemptId` sync | Gabriel Gan (WP3) | [WP3](docs/handoff/WP3_gabriel_gan.md) |
| `server/routes/packs.js`, `client/src/activities/ActivityRenderer.jsx` | one hard-coded flashcard → registry + 3 activity types | Lim Zhi Ying (WP4) | [WP4](docs/handoff/WP4_lim_zhi_ying.md) |
| `client/src/pages/Play.jsx`, `Packs.jsx` | naive `new Audio()` / direct POST → pre-loaded audio (WP2) and IndexedDB outbox (WP3) | Chiew Yee Fan (WP2), Gabriel Gan (WP3) | [WP2](docs/handoff/WP2_chiew_yee_fan.md) |
| `client/vite.config.js` | no PWA block yet → `vite-plugin-pwa` service worker | Gabriel Gan (WP3) | [WP3](docs/handoff/WP3_gabriel_gan.md) |
| parent / admin routes and pages | do not exist yet | Seah Xin Yi (WP5) | [WP5](docs/handoff/WP5_seah_xin_yi.md) |

## Run it (follow this order)

Prerequisites: **Node.js 20+**. You do **not** need to install PostgreSQL — `npm run db:start` runs an
embedded PostgreSQL 18 on port **5433**, and `.env.example` already points to port 5433 by default.

```bash
# Terminal 1 — embedded database (keep this window open)
cd server && npm install && npm run db:start        # PostgreSQL 18 on :5433, creates UTF-8 DB sayit_smart

# Terminal 2 — seed FIRST, then start the API (must be a NEW terminal so Terminal 1 stays running)
cd server
cp .env.example .env                                # Windows cmd: copy .env.example .env
npm run db:seed                                     # drops/creates 5 tables + 4 demo accounts (must print "database seeded")
npm run dev                                         # API on http://localhost:4000

# Terminal 3 — client
cd client && npm install && npm run dev             # http://localhost:5173
```

Then check `http://localhost:4000/api/health` in the browser — it must say `"status":"ok"` before anyone tries to sign in.

Production build (no service worker on this branch yet — WP3 adds it):

```bash
cd client && npm run build && npm run preview       # http://localhost:4173
```

**Using your own installed PostgreSQL instead of the embedded one?** Create an empty UTF-8 database named
`sayit_smart` first (`schema.sql` creates tables, NOT the database itself), switch `.env` to Option A (port 5432
and your password), then re-run `npm run db:seed`.

### Demo accounts on `main` (before the WP5 PR is merged)

Sign in with the **"Grown-ups"** username/password form on the right (children use the avatar buttons on the left).

| Role | Sign in | What you should see on `main` right now |
| --- | --- | --- |
| **Child** | Tap **Aisyah** → picture PIN **🍎 ⭐ 🐱** (apple, star, cat) | Pack list → card → star. Danish: 🍌 ☀️ ⚽ (`1-4-5`) · Mei Ling: ⭐ 🍎 ☀️ (`2-0-4`) |
| **Teacher** | `cikgu.siti` / `Teach@123` | Teacher dashboard + printable child report — fully working |
| **Parent** | `ibu.aisyah` / `Parent@123` | **Parent account verified** placeholder screen — the real read-only summary page arrives with WP5 PR #1 |
| **Administrator** | `admin` / `Admin@123` | Lands on the **Teacher dashboard** (the dedicated `/admin` page and nav link arrive with WP5 PR #1 — clicking "Admin" in the header on `main` still 404s) |

**Troubleshooting when switching accounts or branches:**
- The session is saved in `localStorage` key `sayit.session`. If you get stuck on a 404 or see 401 errors after switching between `main` and a teammate's branch (JWT tokens vs `skeleton-` tokens), open DevTools → Console and run `localStorage.clear()`, then reload — or just use a **separate Incognito window per demo account**.
- "The tablet cannot reach the learning server yet" (no child avatars shown) or `500 INTERNAL_ERROR` on login almost always means either `.env` was missing / pointed at port 5432 while the DB runs on 5433, or `npm run db:seed` was never run.

The PIN pad order is 🍎 🍌 ⭐ 🐱 ☀️ ⚽ (indices 0–5); a PIN is three taps in order.

## WP1 — what works on this branch

- Picture-PIN sign-in: tap avatar → tap 3 pictures (wrong PIN resets gently, never locks out).
- Spoken prompts: every prompt is a recorded clip in a friendly American girl voice (edge-tts
  `en-US-AnaNeural`, the same voice as the word clips) played by `lib/speech.js` `speakPrompt()`;
  any unrecorded sentence falls back to the browser voice, preferring a US girl/female voice.
- Pack list: 3 seeded packs, every prompt has a 🔊 "hear" button, 96 px targets.
- Card screen: tap the picture to hear the word (baseline `new Audio()` — WP2 makes it pre-loaded and
  measured), Replay / Slow, "I said it!" → star + chime overlay → next card → stars page.
- Stars page: total stars, badges, recent star cards (stars are never revoked — they are correct attempts).
- Teacher: dashboard rows and the printable report call the same server query, so numbers match.
- Accessibility: axe-core scan of the four child screens — **0 violations**, 0 learning-area controls
  under 96 px (`evidence/wp1-usability/axe-report.md`).

### WP1 evidence in this branch

| File | Content |
| --- | --- |
| `evidence/wp1-usability/axe-report.md` | axe-core scan (WCAG 2.1/2.2 A+AA + best-practice), target-size audit |
| `evidence/wp1-usability/checklist.md` | 8-row heuristic walkthrough + what is still to collect |
| `evidence/screens/01…08*.png` | sign-in, PIN pad, packs, flashcard, reward, stars, teacher, report |

Still on the leader's plate: Lighthouse before/after PNGs, `targets.png`, Narrator pass, video
segment 0:00–2:00, push to GitHub, merge the four PRs. See `docs/handoff/00_leader_checklist.md`.

## Team handoff — who does what next

| WP | Owner | Branch | Handoff file | Evidence they upload |
| --- | --- | --- | --- | --- |
| WP2 Performance | Chiew Yee Fan | `wp2-performance` | `docs/handoff/WP2_chiew_yee_fan.md` | `evidence/wp2-performance/trace.png`, `trials.csv`, `summary.md` |
| WP3 Offline | Gabriel Gan Heng Qing | `wp3-offline` | `docs/handoff/WP3_gabriel_gan.md` | `evidence/wp3-offline/indexeddb.png`, `queue-drain.log`, `rowcounts.md`, `db-checks.txt`, `test-run.txt` |
| WP4 Modularity | Lim Zhi Ying | `wp4-modularity` (+ `wp4-sixth-activity`) | `docs/handoff/WP4_lim_zhi_ying.md` | `evidence/wp4-modularity/pr-diff.txt`, `test-run.txt`, `add-activity.mp4`, `sixth-type-card.md` |
| WP5 Security | Seah Xin Yi | `wp5-security` | `docs/handoff/WP5_seah_xin_yi.md` | `evidence/wp5-security/403.png`, `role-matrix.md`, `auth-tests.txt` |

Read `docs/handoff/README.md` first: branch rules, merge order (WP5 → WP2 → WP3 → WP4), and the
one-owner-per-file rule. Commit / PR / tag message templates are in `docs/handoff/git-playbook.md`.

## Repository layout

```
sayit-smart/
├── client/                     React + Vite (PWA block arrives with WP3)
│   ├── public/audio/           24 word clips (MP3) + narrator/ prompt clips + chime.wav
│   ├── public/icons/           PWA icons (192, 512, maskable)
│   ├── src/
│   │   ├── activities/         ActivityRenderer.jsx  (placeholder for WP4)
│   │   ├── api/client.js       fetch wrapper + ApiError
│   │   ├── components/         Brand, ChildHeader, AdultHeader, StarBurst, ProtectedRoute
│   │   ├── context/            AuthContext.jsx
│   │   ├── lib/                speech.js (spoken prompts), format.js
│   │   ├── pages/              SignIn, Packs, Play, Stars, Teacher, Report
│   │   └── styles/             theme.css, child.css
│   ├── index.html
│   └── vite.config.js
├── server/                     Express API
│   ├── app.js, server.js
│   ├── db/                     pool.js, schema.sql, seed.js, embedded.js
│   ├── lib/errors.js           one JSON error shape
│   ├── middleware/             auth.js, requireRole.js   (placeholders for WP5)
│   ├── routes/                 auth.js (WP5), packs.js (WP4), attempts.js (WP3), teacher.js (leader)
│   └── .env.example
├── evidence/                   WP1 only + screens/
├── docs/handoff/               per-member instructions, leader checklist, git playbook
├── scripts/                    make_audio.py, make_narrator.py, make_chime.py, make_icons.py
└── .gitignore
```

### Database (5 tables — leader's `server/db/schema.sql`)

`users` (accounts + roles) · `children` (profile, avatar, `pin_hash`, `parent_user_id`) · `packs` ·
`cards` (`activity_type`, `meta` jsonb) · `attempts` (`client_attempt_id` UNIQUE = the idempotency key
WP3 uses, append-only trigger refusing UPDATE/DELETE).

## Notes for the team

- **Audio assets** are committed: 24 word clips generated with `edge-tts` (`scripts/make_audio.py`),
  14 narrator prompt clips (`scripts/make_narrator.py`, voice `en-US-AnaNeural`), the chime
  (`scripts/make_chime.py`) and the icons (`scripts/make_icons.py`).
- **Windows + Application Control**: `client/package.json` overrides Rollup with `@rollup/wasm-node`
  because the native `rollup-win32-x64-msvc.node` is blocked on locked-down machines. Keep the
  `overrides` block when you add packages.
- **Seed error `character ... has no equivalent in encoding "WIN1252"`**: your database was created
  with the Windows code page — use `npm run db:start` (creates a UTF-8 database) or recreate it as UTF-8.
- **Reset demo data**: `cd server && npm run db:seed`.
- **Do not commit** `server/.env`, `node_modules/`, `dist/`, `server/.pgdata/`.
