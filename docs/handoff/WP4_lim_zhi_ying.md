# WP4 — Modularity & extensibility — Lim Zhi Ying

> **Historical:** this work package is complete and merged into `main` — see the top-level [`README.md`](../../README.md) for the finished prototype.


**You own:** a new activity type can be added by one person in one evening, without touching the
screens that already work.
**Branch:** `wp4-modularity` (from `main`); a second branch `wp4-sixth-activity` (or a second PR) for
the live “add a sixth type” proof.
**Video segment:** 5:00–6:30 in the group video.

## What you build

| File | Action | What it does |
| --- | --- | --- |
| `client/src/activities/registry.js` | **create** | The single map `activityType → component` (`flashcard`, `matching`, `listen-choose`) + `getActivity(type)`; header comment documents the shared contract |
| `client/src/activities/ActivityRenderer.jsx` | **replace placeholder** | Looks the type up in the registry and renders it; unknown type → friendly message, never a crash |
| `client/src/activities/Flashcard.jsx` | **create** | Move the leader's flashcard out of `ActivityRenderer.jsx` behind the contract: `{card, onPlay, onAttempt, busy}` — tap picture to hear, Replay, Slow, “I said it!” |
| `client/src/activities/Matching.jsx` | **create** | Second type: big picture + 3 word buttons from `card.meta.options`; wrong pick → `onAttempt({correct:false})`, gentle wiggle, no star; correct → `onPlay()` then `onAttempt({correct:true})` |
| `client/src/activities/ListenChoose.jsx` | **create** | Third type: “Hear the word” button then 3 picture buttons from `card.meta.options` (`{word, image}`); same non-punitive rule |
| `client/tests/registry.test.js` | **create** | Every seeded `activityType` resolves to a function; unknown type → `undefined`; registry is a plain object (one new entry = one line) |
| `server/routes/packs.js` | **own / review** | You own the `activityType` contract on the server too: `{ id, packId, word, image, audioFile, activityType, meta }`. The seed already has the three types — keep the two ends in step |
| `client/src/pages/Play.jsx` | **no change needed** | The player already passes `{card, onPlay, onAttempt, busy}` to `ActivityRenderer` — that is the point |
| `client/src/styles/child.css` | **append only** | The styles for the three types already exist (`.choice-grid`, `.picture-choice`, `.is-wrong`, …). If your new type needs styles, add a commented block at the end — do not restyle existing classes |

Install: `cd client && npm i -D vitest` (add `"test": "vitest run"` to `client/package.json`).

The seeded database already hands out all three types (Animals = `flashcard`, Fruits = `matching`,
Daily Actions = `listen-choose`) with `meta.options` filled — no seed change needed.

## The contract (put this at the top of `registry.js`)

```
props.card                   { id, packId, word, image, audioFile, activityType, meta }
props.onPlay(opts?)          plays the card's clip; opts = { rate }  (1 normal, 0.7 slow)
props.onAttempt({ correct }) reports ONE completed attempt; the player rewards correct:true
props.busy                   true while the reward overlay is showing — ignore taps
```

## The “sixth activity type” proof (this is the evidence)

After `wp4-modularity` is merged, open a fresh branch `wp4-sixth-activity` from `main` and add ONE
new type (for example `trace-word` or `count-objects`):

1. New folder + component: `client/src/activities/TraceWord.jsx` (uses only the contract above).
2. **One line** in `registry.js`: `'trace-word': TraceWord,` (plus its import line).
3. Point one seeded card at it — a data change, not a code change:
   `UPDATE cards SET activity_type = 'trace-word' WHERE id = 1;` (or add a fourth pack in a scratch
   SQL, do not edit the leader's `seed.js`).
4. Reload → the card renders and plays. `npm test` still green.

Then capture the diff:

```bash
git diff --stat main...HEAD          # new files + registry.js only
git diff main...HEAD -- client/src/activities/registry.js   # shows the single added line
```

Open the PR and screenshot **Files changed** (green new files, one changed line).

## Evidence to upload — `evidence/wp4-modularity/`

| File | Content |
| --- | --- |
| `pr-diff.txt` | Output of `git diff --stat main...HEAD` and the `registry.js` diff for the sixth type (or the PR Files-changed summary) |
| `test-run.txt` | Output of `npm test` in `client/` (registry contract + any queue tests already merged) |
| `add-activity.mp4` | Screen recording of adding the sixth type: new folder, one registry line, reload, play, diff, tests green |
| `sixth-type-card.md` | One short note: type name, the SQL line you ran, which pack/card plays it |

## Video segment 5:00–6:30

Show the new activity folder in the editor, the single registry line, reload the app, play the new
activity, show `git diff --stat` and the green tests. Say: “nothing that already worked was edited”.

## Definition of done

- [ ] Three built-in types work in their packs (Animals flashcard, Fruits matching, Daily Actions listen-choose)
- [ ] A sixth type works and the diff is **new files + one registry line** (no edits to `Play.jsx`, `Packs.jsx`, `App.jsx`)
- [ ] `npm test` green; evidence files above uploaded; video segment recorded; PR → `main`

## Do not touch

`server/db/schema.sql`, `server/db/seed.js`, `server/routes/attempts.js` (WP3), `server/routes/auth.js`
or middleware (WP5), the audio module (WP2). In `Play.jsx` you should need **zero** edits — if you
find yourself editing it, the registry is leaking.
