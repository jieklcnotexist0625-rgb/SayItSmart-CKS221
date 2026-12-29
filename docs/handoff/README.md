# Team handoff — who builds what on top of the leader's skeleton

> **Historical document.** These handoff notes describe the state of `main` *before* the work
> packages were merged. All five work packages (WP1–WP5) are now merged into `main`, so the
> placeholder tables below are no longer accurate — see the top-level [`README.md`](../../README.md)
> for the finished prototype.

`main` is **Lim Chin Jiek's part only**: WP1 (child screens + accessibility) and the backend
skeleton (database, seed, app, teacher dashboard/report). Everything else is a clearly marked
placeholder that its owner replaces on their own branch.

Each owner works on **their branch**, commits under **their own GitHub account**, and opens a
pull request into `main`. A pull request is only merged when it carries its **evidence files** and
its **video segment**.

| WP | Owner | Branch | Handoff file | Evidence folder |
| --- | --- | --- | --- | --- |
| WP2 Performance | Chiew Yee Fan | `wp2-performance` | [WP2_chiew_yee_fan.md](WP2_chiew_yee_fan.md) | `evidence/wp2-performance/` |
| WP3 Fault tolerance & offline | Gabriel Gan Heng Qing | `wp3-offline` | [WP3_gabriel_gan.md](WP3_gabriel_gan.md) | `evidence/wp3-offline/` |
| WP4 Modularity & extensibility | Lim Zhi Ying | `wp4-modularity` | [WP4_lim_zhi_ying.md](WP4_lim_zhi_ying.md) | `evidence/wp4-modularity/` |
| WP5 Security & role-based access | Seah Xin Yi | `wp5-security` | [WP5_seah_xin_yi.md](WP5_seah_xin_yi.md) | `evidence/wp5-security/` |

Remote: **https://github.com/jieklcnotexist0625-rgb/SayItSmart-CKS221** — branch names, commit
messages, PR titles/bodies and tag messages ready to copy are in [git-playbook.md](git-playbook.md).

## Files that are placeholders right now (do not mistake them for finished work)

| File | Placeholder for | Owner who replaces it |
| --- | --- | --- |
| `server/routes/auth.js` | skeleton login (`skeleton-<id>` token) | Seah Xin Yi (WP5) |
| `server/middleware/auth.js` | skeleton token lookup | Seah Xin Yi (WP5) |
| `server/middleware/requireRole.js` | role gate — keep the behaviour, test it | Seah Xin Yi (WP5) |
| `server/routes/attempts.js` | plain INSERT, no idempotency | Gabriel Gan (WP3) |
| `server/routes/packs.js` | card descriptor endpoint (contract owner) | Lim Zhi Ying (WP4) |
| `client/src/activities/ActivityRenderer.jsx` | one hard-coded flashcard | Lim Zhi Ying (WP4) |
| `client/src/pages/Play.jsx` | naive `new Audio()` + direct POST | WP2 (audio) and WP3 (queue) grow it |
| `client/vite.config.js` | no PWA block yet | Gabriel Gan (WP3) |

Everything else in `server/db/`, `server/app.js`, `server/routes/teacher.js`, the child pages
(`SignIn`, `Packs`, `Stars`), `Teacher`/`Report`, `theme.css`, `child.css` is the leader's WP1 work.

## How to start (each member)

```bash
git clone <repo-url> sayit-smart
cd sayit-smart
git checkout -b wpX-your-topic
# follow your handoff file, then:
git add <your files>
git commit -m "WPx: <what you built>"
git push -u origin wpX-your-topic
```

Open the pull request on GitHub with **Files changed** as part of your evidence (WP4 needs it).

## Coordination rules (to keep merges boring)

1. **One owner per file.** If you must edit a file owned by someone else, say so in the PR
   description and keep the edit to the smallest possible diff.
2. **`Play.jsx` is touched by three people** (WP2 audio, WP3 queue, WP4 via `ActivityRenderer`).
   Suggested merge order: WP2 → WP3 → WP4. If you merge later, rebase on `main` first.
3. **`server/app.js`** is the leader's file; WP5 asks the leader (or adds the two router lines in
   their PR) to mount `/api/parent` and `/api/admin`.
4. **`child.css` / `theme.css`** are the leader's; if your activity needs new styles, add them in a
   clearly commented block at the end of `child.css` (WP4) — no restyling of existing classes.
5. **Never commit** `server/.env`, `node_modules/`, `dist/`, `server/.pgdata/`.
6. Every PR description answers: *what attribute does this prove, what evidence file did you add,
   what command did you run to check it.*

## Integration order suggested to the leader

1. WP5 (security) — replaces the skeleton login first, everything else then runs on real JWTs.
2. WP2 (audio) — small diff in `Play.jsx` / `Packs.jsx`.
3. WP3 (offline) — PWA + outbox; touches `Play.jsx`, `main.jsx`, `vite.config.js`.
4. WP4 (modularity) — registry + activities; last because it refactors the renderer.

After each merge: `cd server && npm run db:seed && npm run dev`, `cd client && npm run build && npm run preview`,
walk the learning loop once (Aisyah PIN 🍎 ⭐ 🐱), check the teacher dashboard numbers.
