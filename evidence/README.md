# Evidence — SayIt Smart (Group 16)

Every quality attribute claimed in the submission document is backed by a file in this folder.
All five work packages are merged into `main`; the evidence below is the final set.

| WP | Attribute | Folder | Files | Owner |
| --- | --- | --- | --- | --- |
| WP1 | Usability & accessibility | `wp1-usability/`, `screens/` | `axe-report.md` (axe-core: **0 violations**, 0 learning-area controls under 96 px), `lighthouse.png` (Chrome Lighthouse Accessibility **100/100** — single capture, no fixes needed), `checklist.md` (8-row heuristic walkthrough), `screens/01…08*.png` (sign-in, PIN pad, packs, flashcard, reward, stars, teacher, report) | Lim Chin Jiek |
| WP2 | Performance (under 100 ms) | `wp2-performance/` | `summary.md` (50 trials: median **1.3 ms**, p95 **1.56 ms**, max 1.9 ms), `trials.csv`, `trace.png` | Chiew Yee Fan |
| WP3 | Fault tolerance & offline | `wp3-offline/` | `rowcounts.md` (9 → 9 → 13, +4 rows, 0 duplicates), `indexeddb.png`, `queue-drain.log`, `db-checks.txt`, `test-run.txt` | Gabriel Gan Heng Qing |
| WP4 | Modularity & extensibility | `wp4-modularity/` | `pr-diff.txt` (new `TraceWord.jsx` + 2 lines in `registry.js`), `sixth-type-card.md` (`trace-word`), `test-run.txt` (5/5) | Lim Zhi Ying |
| WP5 | Security & role-based access | `wp5-security/` | `403.png`, `parent-scope.png`, `role-matrix.md` (9 endpoints × 4 roles), `auth-tests.txt` (54/54 PASS) | Seah Xin Yi |

## Teacher dashboard == report

`screens/07-teacher.png` and `screens/08-report.png` come from the same `getChildSummary()` query in
`server/routes/teacher.js`, so the dashboard row and the printed report always show the same numbers.

## Still to add to `wp1-usability/` (leader)

`targets.png` (computed width × height ≥ 96 px) and the narrator-pass notes in `checklist.md` — see
`wp1-usability/checklist.md` for the exact steps. Lighthouse is already captured as `lighthouse.png`
(Accessibility **100/100**; one capture is enough because no fixes were needed).
