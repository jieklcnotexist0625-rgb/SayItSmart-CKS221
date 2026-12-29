# Git playbook — remote, commit messages, PR titles, tags

> **Historical:** this work package is complete and merged into `main` — see the top-level [`README.md`](../../README.md) for the finished prototype.


Repository: **https://github.com/jieklcnotexist0625-rgb/SayItSmart-CKS221**

Convention: `type(scope): short imperative summary` (≤ 72 characters), optional body as bullets.
Types: `feat`, `fix`, `test`, `docs`, `refactor`, `chore`. Scopes: `wp1`…`wp5`, `handoff`,
`integration`, `submission`, `release`.

## 1. First push (leader, now)

The repo on GitHub is empty, so no pull is needed. From `sayit-smart/`:

```bash
git remote add origin https://github.com/jieklcnotexist0625-rgb/SayItSmart-CKS221.git
git remote -v                                   # should show origin -> ...SayItSmart-CKS221.git
git branch --show-current                       # must print: main
git push -u origin main
```

In VS Code: Source Control → **Publish Branch** (make sure the branch shown is `main`).

**Do not** run `git push --all`, `git push --mirror` or publish the branch
`reference/full-prototype` — that is the leader's private local reference and is not part of the
submission.

First commit message (already applied to the root commit):

```
feat(wp1): child learning screens, picture-PIN sign-in and backend skeleton
```

GitHub → repo **About** description:

```
SayIt Smart — quality-driven PWA prototype (CKS221/CSE341 Assignment 2, Group 16). React + Vite PWA, Express, PostgreSQL.
```

Topics: `react` `vite` `pwa` `express` `postgresql` `accessibility` `usm` `cks221`

Make sure `jieklc@student.usm.my` is added to your GitHub account (Settings → Emails) so the
commits are linked to your profile.

## 2. Leader — commits coming soon

| When | Commit message |
| --- | --- |
| Lighthouse before/after PNGs added | `docs(wp1): add Lighthouse accessibility report (before/after) and target-size screenshot` |
| You fix something Lighthouse flagged | `fix(wp1): improve contrast of pack subtitle after Lighthouse audit` |
| Narrator pass notes added | `docs(wp1): add Narrator walkthrough notes to the WP1 checklist` |
| Two-page docx copied into `docs/submission/` and placeholders filled | `docs(submission): add quality-driven prototype document with filled placeholders` |
| After merging WP2 + WP3, `Play.jsx` needs reconciling | `fix(integration): reconcile audio preload with offline queue in Play.jsx` |
| Final README / evidence index update | `docs(readme): update evidence index and verification steps` |
| Final tag | `chore(release): tag w13 for Assignment 2 submission` |

Merging PRs: accept GitHub's default merge commit message
(`Merge pull request #N from <username>/wpX-...`). If you squash instead, use the PR title, e.g.
`feat(wp5): JWT sessions, role-based access and parent-scoped summaries (#1)`.

## 3. Teammates — branches, commits, PR titles

### WP2 — Chiew Yee Fan · branch `wp2-performance`

Commits:
```
feat(wp2): pre-load audio clips into an Audio map when the pack list opens
feat(wp2): measure tap-to-sound latency with performance marks and store trials
test(wp2): cover median, p95 and CSV export for latency trials
docs(wp2): add performance trace, 50-trial CSV and summary
```
PR title: `WP2 — Performance: pre-loaded audio clips and tap-to-sound latency evidence`

### WP3 — Gabriel Gan Heng Qing · branch `wp3-offline`

Commits:
```
feat(wp3): add PWA service worker, manifest and audio caching
feat(wp3): add per-child IndexedDB outbox and sync queue
feat(wp3): make attempt sync idempotent with client attempt ids
test(wp3): cover queue retry, dedupe and append-only attempts
docs(wp3): add IndexedDB, queue drain and row-count evidence
```
PR title: `WP3 — Fault tolerance: offline IndexedDB outbox, idempotent sync and PWA shell`

### WP4 — Lim Zhi Ying · branch `wp4-modularity`, then `wp4-sixth-activity`

Commits on `wp4-modularity`:
```
feat(wp4): add activity registry with flashcard, matching and listen-choose
test(wp4): guard the activity registry contract
docs(wp4): add registry test run
```
PR title: `WP4 — Modularity: activity registry and three activity types`

Commits on `wp4-sixth-activity` (after the first PR is merged):
```
feat(wp4): add trace-word sixth activity type (new files + one registry line)
docs(wp4): add sixth-activity diff and recording
```
PR title: `WP4 — Extensibility proof: sixth activity type in new files plus one registry line`

### WP5 — Seah Xin Yi · branch `wp5-security`

Commits:
```
feat(wp5): replace skeleton login with JWT sessions and role claims
feat(wp5): add parent-scoped summary and admin routes
feat(wp5): add parent and admin pages with role-protected routes
test(wp5): add role matrix, parent scoping and 403 suite
docs(wp5): add 403 screenshot, role matrix and auth test log
```
PR title: `WP5 — Security: JWT sessions, role-based access and parent-scoped summaries`

## 4. Pull request description template (every member)

```markdown
## What this PR does
<one or two sentences>

## Quality attribute proven
WPx — <attribute>: <the claim in one sentence>

## Evidence added
- evidence/wpX-.../<file> — <what it shows>

## How I checked it
- `<command>` → <result>
- `<command>` → <result>

## Video segment
<start>–<end> in the group video

## Shared files touched
<file> — <why, one line>   (write "none" if none)
```

## 5. Tags (end of each block, per the build plan)

```bash
git tag -a w11 -m "Block 1: WP5 security merged"        # after first PR
git tag -a w12 -m "Block 2: WP2 + WP3 merged"           # after audio + offline
git tag -a w13 -m "Assignment 2 submission: integrated prototype"   # after WP4 + docs
git push origin w13        # push only the tags you want visible
```

## 6. Rules before every push

- `git branch --show-current` → push only `main` or your `wpX-…` branch.
- `git status` → no `server/.env`, `node_modules/`, `dist/`, `server/.pgdata/` in the list.
- Commit as yourself (your own GitHub account), never from a shared laptop under someone else's name.
- A PR without its evidence files and video segment is not merged.
