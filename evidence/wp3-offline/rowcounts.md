# WP3 Offline Sync — SQL Row Counts (`child_id = 1`, Aisyah)

Query: `SELECT COUNT(*) FROM attempts WHERE child_id = 1;`

| Stage | Row Count | Notes |
| --- | --- | --- |
| Before going offline | 9 | Baseline seeded/existing attempts |
| While offline (4 cards completed) | 9 | Attempts stored in IndexedDB `outbox:1`, 0 failed writes to DB |
| After reconnecting (queue drained) | 13 | Exactly 4 new rows synced (`+4`), 0 duplicates |

No duplicate `client_attempt_id` rows were created.