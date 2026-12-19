# Evidence — `main` (Lim Chin Jiek's part: WP1 + skeleton)

This branch carries **WP1 evidence only**. The other four evidence folders are produced by their
owners on their own branches (see `docs/handoff/README.md`).

| Claim | Folder | Files | Produced by |
| --- | --- | --- | --- |
| Usability & accessibility (WP1) | `wp1-usability/` | `axe-report.md` — axe-core scan of sign-in, PIN pad, pack list, flashcard player: **0 violations**, 0 learning-area controls under 96 px; `checklist.md` — 8-row heuristic walkthrough | headless-Edge check run by the leader against the `main` build + manual walkthrough |
| Screenshots of WP1 screens | `screens/` | `01-signin`, `02-pin-pad`, `03-packs`, `04-flashcard`, `05-reward`, `06-stars`, `07-teacher`, `08-report` (PNG, 1280 × 900) | headless Edge against the `main` build |
| Teacher dashboard == report | `screens/07-teacher.png`, `screens/08-report.png` | Both call `getChildSummary()` in `server/routes/teacher.js`; run shows 8 attempts / 8 stars in both | `main` build |

## Evidence that arrives with the other PRs (not in `main` yet)

| WP | Owner | Files that will appear in `evidence/` |
| --- | --- | --- |
| WP2 Performance | Chiew Yee Fan | `wp2-performance/trace.png`, `trials.csv`, `summary.md` |
| WP3 Fault tolerance & offline | Gabriel Gan | `wp3-offline/indexeddb.png`, `queue-drain.log`, `rowcounts.md`, `db-checks.txt`, `test-run.txt` |
| WP4 Modularity & extensibility | Lim Zhi Ying | `wp4-modularity/pr-diff.txt`, `test-run.txt`, `add-activity.mp4`, `sixth-type-card.md` |
| WP5 Security & role-based access | Seah Xin Yi | `wp5-security/403.png`, `role-matrix.md`, `auth-tests.txt` |

## Still to add to `wp1-usability/` (leader)

`lighthouse-before.png`, `lighthouse-after.png`, `targets.png` — see `wp1-usability/checklist.md`.
