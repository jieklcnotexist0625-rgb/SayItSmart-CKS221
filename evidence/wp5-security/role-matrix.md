# WP5 Role × Endpoint Matrix

Generated from `npm test` against `http://localhost:4000` on 2026-12-20T16:08:04.871Z.

| Endpoint | Child | Teacher | Parent | Admin |
| --- | --- | --- | --- | --- |
| `GET /api/packs` | 200 | 200 | 200 | 200 |
| `GET /api/packs/:id/cards` | 200 | 200 | 200 | 200 |
| `POST /api/attempts` | 201 | 403 | 403 | 403 |
| `GET /api/attempts/mine` | 200 | 403 | 403 | 403 |
| `GET /api/teacher/overview` | 403 | 200 | 403 | 200 |
| `GET /api/teacher/children/:id/report` | 403 | 200 | 403 | 200 |
| `GET /api/parent/summary` | 403 | 403 | 200 | 403 |
| `GET /api/parent/children/:id/summary (own child)` | 403 | 403 | 200 | 403 |
| `GET /api/admin/overview` | 403 | 403 | 403 | 200 |
