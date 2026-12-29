# Leader checklist — Lim Chin Jiek (WP1 + integration)

> **Historical document.** This checklist was written before the other work packages were merged.
> WP2–WP5 are now merged into `main`; see the top-level [`README.md`](../../README.md) for the
> finished prototype and current run/usage instructions.

## Already in `main` (your part)

- **Backend you own:** `server/db/pool.js`, `schema.sql`, `seed.js`, `embedded.js`; `server/app.js`,
  `server/server.js`, `server/lib/errors.js`; `server/routes/teacher.js` (dashboard + report, one
  shared `getChildSummary` query so the numbers always match).
- **WP1 child screens:** `client/src/pages/SignIn.jsx` (picture-PIN), `Packs.jsx`, `Play.jsx` (the
  card screen skeleton), `Stars.jsx`; `Teacher.jsx` + `Report.jsx`; `theme.css` + `child.css`;
  shared components (`Brand`, `ChildHeader`, `AdultHeader`, `StarBurst`, `ProtectedRoute`),
  `AuthContext`, `api/client.js`, `lib/speech.js`, `lib/format.js`.
- **Content assets:** `client/public/audio/*` (24 clips + chime), `client/public/icons/*`,
  `scripts/make_audio.py`, `make_chime.py`, `make_icons.py`.
- **WP1 evidence so far:** `evidence/wp1-usability/axe-report.md` (axe-core, 0 violations),
  `checklist.md` (8-row walkthrough), `evidence/screens/01…08` (sign-in, PIN pad, packs, flashcard,
  reward, stars, teacher, report).

## Still on your plate (WP1 + release)

1. **Push the repo** to GitHub (`main` only — see “Branch hygiene” below) and add the repo link +
   demo accounts to the submission docx. Add the other four as collaborators or make it public.
2. **Lighthouse accessibility** on the production build (Chrome DevTools → Lighthouse →
   Accessibility → Analyse). Save `evidence/wp1-usability/lighthouse-before.png` (current) and
   `lighthouse-after.png` after any fix you make from the report; write the score into the
   submission’s `[__]/100` placeholder. axe-core is already 0 violations; Lighthouse is the score
   the marker expects to see.
3. **`targets.png`** — Chrome → Inspect (Ctrl+Shift+C) on a pack card / “I said it!” button showing
   the computed width × height (≥ 96 px), saved into `evidence/wp1-usability/`.
4. **Narrator pass** (Win+Ctrl+Enter) over sign-in + one card; note anything confusing in
   `checklist.md` and fix it.
5. **Your video segment 0:00–2:00**: title card + repo tree (M1–M5 → folders) + child sign-in → pack
   list → one card played → star → Lighthouse report. Record against the local build, 125 % zoom.
6. **Merge the four PRs** (suggested order WP5 → WP2 → WP3 → WP4; see `docs/handoff/README.md`),
   re-run the full loop after each merge, then tag `w13`.
7. **Fill the submission docx**: repo URL, credentials, video link, measured numbers
   (latency median/p95 from WP2, Lighthouse score, offline row counts from WP3, 403 from WP5).
   Keep it exactly 2 pages in Word (verify with Word COM `ComputeStatistics(2)`).

## Branch hygiene (important)

- `main` = your part + placeholders. Push **only** `main`: `git push -u origin main`.
- Teammates push `wp2-performance`, `wp3-offline`, `wp4-modularity`, `wp5-security` (and
  `wp4-sixth-activity`) to the same GitHub repo.
- A local branch `reference/full-prototype` exists in this working copy only (the leader's private
  integration reference). **Do not push it** — `git push --all` or `git push --mirror` would leak it.
  Delete it locally (`git branch -D reference/full-prototype`) once the four PRs are merged if you
  prefer.
- Every commit in `main` is yours; each teammate commits under their own GitHub account on their
  branch, so the PR list reads as the contribution table.
