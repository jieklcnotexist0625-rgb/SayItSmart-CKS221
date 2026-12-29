# WP2 — Performance — Chiew Yee Fan

> **Historical:** this work package is complete and merged into `main` — see the top-level [`README.md`](../../README.md) for the finished prototype.


**You own:** the word starts playing within 100 ms of the child's finger touching the card.
**Branch:** `wp2-performance` (from `main`).
**Video segment:** 2:00–3:30 in the group video.

## What you build

| File | Action | What it does |
| --- | --- | --- |
| `client/src/audio/preload.js` | **create** | One `Audio` element per clip, created when the pack list opens and kept in a `Map`; `preloadClip(src)`, `preloadClips(sources)`, `getClip(src)` |
| `client/src/audio/player.js` | **create** | `playClip(src, {rate})` plays a buffered element and resolves on its `playing` event; `playFromTap(cardId, src, opts)` marks the tap (`performance.mark('sayit:tap:<id>')`), plays, measures (`performance.measure('sayit:tap-to-audio:<id>')`) and logs `[SayIt] tap -> audio N ms`; `playChime()` for `/audio/chime.wav` |
| `client/src/lib/trials.js` | **create** | Stores each measured tap in `localStorage` key `sayit.trials`; `percentile()`, `trialStats()`, `trialsCsv()` (same method as Sheets `MEDIAN` / `PERCENTILE`) |
| `client/src/pages/Play.jsx` | **edit** | Replace the skeleton `new Audio()` in `handlePlay` with `playFromTap`; keep the measured value for the attempt (`latencyMs`); record normal-speed taps with `recordTrial`; show the small `⚡ tap → sound N ms` chip; use `playChime()` for the reward |
| `client/src/pages/Packs.jsx` | **edit** | When the pack list loads, fetch the cards of each pack and pre-load every `audioFile` + `/audio/chime.wav`; show `🎧 Getting sounds ready… N/M` and `🎧 All sounds are ready` |
| `client/vite.config.js` | **coordinate** | The audio cache rule (`/audio/*` → `CacheFirst`, cache `sayit-audio`) belongs in the PWA block owned by Gabriel (WP3). Agree with him; if you add it yourself, touch only the `runtimeCaching` array |

Look at the existing `.latency-chip` and `.sounds-status` classes in `client/src/styles/child.css` — the
styles already exist, you do not need to edit the stylesheet.

Install nothing new (the browser `Audio` API is enough).

## How to measure (this is the part that earns marks)

1. `cd client && npm run build && npm run preview` → http://localhost:4173 (the pre-loading works in dev too).
2. Sign in as Aisyah (PIN 🍎 ⭐ 🐱), open **Animals**, wait for “All sounds are ready”.
3. Open DevTools → **Performance** → Record → tap the cat → Stop. Save the screenshot as `trace.png`
   (both the click marker and the audio start marker must be visible, address bar included).
4. Open DevTools → **Console**. Tap the picture 50 times; each tap prints `[SayIt] tap -> audio N ms`.
5. Export the 50 numbers: in the Console run
   `copy(localStorage.getItem('sayit.trials'))` → paste into a file, or build `trials.csv` from the
   JSON with the header `trial,at,cardId,word,latencyMs`.
6. In Google Sheets / Excel: `=MEDIAN(range)` and `=PERCENTILE(range,0.95)`.

Target: **p95 under 100 ms** on the tablet you demonstrate with. (For reference, the leader's
headless-Edge run of the same design measured a median around 4 ms and p95 around 5 ms — your
number on the real tablet is the one that goes in the submission.)

## Evidence to upload — `evidence/wp2-performance/`

| File | Content |
| --- | --- |
| `trace.png` | DevTools Performance recording, click marker + audio start marker, address bar visible |
| `trials.csv` | 50 rows: `trial,at,cardId,word,latencyMs` |
| `summary.md` | One block: median __ ms, p95 __ ms, max __ ms, 50 trials, device name, browser + version, date |

## Definition of done

- [ ] p95 is under 100 ms on the demo tablet and the trace that produced it is saved
- [ ] No network request fires on tap (DevTools → Network shows nothing new when the picture is tapped)
- [ ] `trials.csv` has exactly 50 rows and `summary.md` quotes the same median/p95
- [ ] Video segment 2:00–3:30 recorded (Performance panel, console log, trials table, p95 spoken aloud)
- [ ] PR `wp2-performance` → `main` contains the files above + evidence

## Do not touch

`server/`, `SignIn.jsx`, `Teacher.jsx`, `Report.jsx`, `theme.css`, `child.css`. Do not change the
activity registry or `ActivityRenderer.jsx` (WP4) or the attempt-saving logic (WP3) — in `Play.jsx`
only change the audio calls, the latency chip and the trial recording.
