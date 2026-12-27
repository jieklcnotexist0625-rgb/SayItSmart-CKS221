# WP4 Sixth Activity Type — Card Note

- **Activity type (`activityType`):** `trace-word`
- **Component:** `client/src/activities/TraceWord.jsx`
- **Registry entry:** `'trace-word': TraceWord,` in `client/src/activities/registry.js`
- **Pack & card playing it:** Pack `1` (**Animals**, slug `animals`), Card `1` (`cat` 🐱)
- **Database:** embedded PostgreSQL (`postgres://postgres:postgres@localhost:5433/sayit_smart`) — `server/db/seed.js` was not modified

## Exact SQL used

```sql
UPDATE cards SET activity_type = 'trace-word' WHERE id = 1;
```

## Verification

- Confirmed row returned: `{ id: 1, pack_id: 1, word: 'cat', activity_type: 'trace-word' }`
- Verified live in Chrome: opening pack **Animals** → Card 1 renders the `TraceWord` activity using only the `{ card, onPlay, onAttempt, busy }` contract.
- Automated registry contract tests remain green (see `test-run.txt`).
