# WP5 — Security & role-based access — Seah Xin Yi

> **Historical:** this work package is complete and merged into `main` — see the top-level [`README.md`](../../README.md) for the finished prototype.


**You own:** a parent cannot read another child’s record, even if they know the address — and a
parent token on a teacher URL is refused by the **server**, not by hiding a link.
**Branch:** `wp5-security` (from `main`).
**Video segment:** 6:30–7:30 in the group video.

## What you replace / build

The leader left you a **throwaway skeleton login** (`skeleton-<userId>` tokens, no signature, no
expiry). Replace it completely; the skeleton files say so at the top.

| File | Action | What it does |
| --- | --- | --- |
| `server/middleware/auth.js` | **replace** | `authenticate`: verify `Authorization: Bearer <JWT>` with `jsonwebtoken`, put `{id, role, name, childId}` on `req.user`; `401 UNAUTHENTICATED` when missing, `401 INVALID_TOKEN` when expired/tampered; export `signToken(user)` with payload `{sub, role, name, childId}` and `expiresIn: '12h'` |
| `server/routes/auth.js` | **replace** | `POST /login` (bcrypt compare → JWT; child username → `403 PICTURE_PIN_REQUIRED`), `POST /child-login` (`{childId, pin:"0-2-3"}` → bcrypt compare `pin_hash` → JWT with `role:'child', childId`), `GET /children` (public avatars), `GET /me` |
| `server/middleware/requireRole.js` | **keep + test** | Already returns `403 {error:{code:'FORBIDDEN', message}}`; make sure every protected router uses it |
| `server/routes/parent.js` | **create** | `GET /api/parent/summary` — children where `parent_user_id = req.user.id`, read-only totals + per-pack; `GET /api/parent/children/:childId/summary` — `404 CHILD_NOT_FOUND` if missing, **`403 FORBIDDEN` if the child’s `parent_user_id` is not this parent**, otherwise the summary |
| `server/routes/admin.js` | **create** | `GET /api/admin/overview` — accounts list + table counts, `requireRole('admin')` |
| `server/app.js` | **edit (2 lines + 2 imports)** | Mount `app.use('/api/parent', parentRoutes)` and `app.use('/api/admin', adminRoutes)` |
| `server/package.json` | **edit** | Add `"test": "node tests/api.test.js"` |
| `client/src/pages/Parent.jsx` | **create** | Read-only summary page: `GET /api/parent/summary`, one card per linked child (stars, attempts, cards practised, per-pack table), “Read-only” pill |
| `client/src/pages/Admin.jsx` | **create** (small) | Accounts + counts table from `/api/admin/overview` |
| `client/src/App.jsx` | **edit (2 routes)** | `/parent` (`roles={['parent']}`) and `/admin` (`roles={['admin']}`) inside `ProtectedRoute` |
| `server/tests/api.test.js` | **create** | The full role-by-endpoint test suite (below) |

`AdultHeader.jsx` already contains the “My child” (parent) and “Admin” nav links and the 403
`Forbidden` screen already exists in `components/ProtectedRoute.jsx` — reuse them.

`jsonwebtoken` and `bcryptjs` are already in `server/package.json`; nothing new to install.

## The test suite you must write (`server/tests/api.test.js`)

Plain Node script using `fetch` against `BASE_URL` (default `http://localhost:4000`), printing
`PASS/FAIL` lines and exiting non-zero on failure. Minimum cases:

1. `GET /api/health` → 200.
2. Teacher / parent / admin password login → 200 + token; wrong password → `401 INVALID_CREDENTIALS`;
   missing field → `400 VALIDATION_ERROR`; malformed JSON → `400 BAD_REQUEST` with the **same error
   shape** `{error:{code,message}}`.
3. Child password login → 403 `PICTURE_PIN_REQUIRED`; child wrong PIN → `401 INVALID_PIN`; right PIN
   (`0-2-3` for Aisyah) → 200 + role `child` + `childId`.
4. No token → 401; garbage token → 401.
5. **Role matrix** (one row per endpoint, one column per role, expected status):

   | Endpoint | Child | Teacher | Parent | Admin |
   | --- | --- | --- | --- | --- |
   | `GET /api/packs` | 200 | 200 | 200 | 200 |
   | `GET /api/packs/:id/cards` | 200 | 200 | 200 | 200 |
   | `POST /api/attempts` | 201 | 403 | 403 | 403 |
   | `GET /api/attempts/mine` | 200 | 403 | 403 | 403 |
   | `GET /api/teacher/overview` | 403 | 200 | 403 | 200 |
   | `GET /api/teacher/children/:id/report` | 403 | 200 | 403 | 200 |
   | `GET /api/parent/summary` | 403 | 403 | 200 | 403 |
   | `GET /api/parent/children/:id/summary` (own child) | 403 | 403 | 200 | 403 |
   | `GET /api/admin/overview` | 403 | 403 | 403 | 200 |

6. Parent scoping: parent summary lists **only Aisyah**; `GET /api/parent/children/<Danish id>/summary`
   → `403 FORBIDDEN`; unknown child → `404`; parent on teacher overview → `403 FORBIDDEN` (not an empty list).
7. `POST /api/attempts` with a body `childId` for another child is ignored — the row belongs to the token’s child.

Make the suite write its own evidence files (see below) so the PR always carries fresh output.

## Evidence to upload — `evidence/wp5-security/`

| File | Content |
| --- | --- |
| `403.png` | Chrome two profiles: parent signed in; teacher URL (`/teacher` or `GET /api/teacher/overview`) typed by hand → Network panel shows the red **403** (address bar visible) |
| `role-matrix.md` | The role × endpoint table generated from your test run (actual status codes, not expected) |
| `auth-tests.txt` | Full `PASS/FAIL` output of `npm test` in `server/` |
| `parent-scope.png` (optional) | Parent summary page showing only Aisyah, plus the 403 JSON for Danish |

## Video segment 6:30–7:30

Second browser profile signed in as `ibu.aisyah`; type the teacher URL by hand; Network panel shows
`403 FORBIDDEN`; optionally `curl`/Postman with the parent token; say that hiding the link is not
the control — the middleware is.

## Definition of done

- [ ] Parent token on any teacher route returns **403**, including when typed by hand
- [ ] Parent cannot read Danish/Mei Ling; parent summary returns only Aisyah
- [ ] No `skeleton-` token code remains anywhere (`grep -r "skeleton-" server/` is empty)
- [ ] `npm test` in `server/` passes and writes `auth-tests.txt` + `role-matrix.md`
- [ ] Evidence files above uploaded; video segment recorded; PR `wp5-security` → `main`

## Do not touch

`server/db/*`, `server/routes/teacher.js`, `server/routes/attempts.js` (WP3), `client/src/activities/*`
(WP4), `client/src/audio/*` (WP2), `theme.css`. Keep the shared error shape from `server/lib/errors.js`.
