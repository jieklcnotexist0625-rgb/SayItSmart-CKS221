# WP1 — Heuristic walkthrough checklist (child learning loop)

Owner: Lim Chin Jiek. Tested on the `main` branch build (headless Microsoft Edge, production build
on `http://localhost:4173`) and reviewed from the screenshots in `../screens/`.
Automated companion: `axe-report.md` (axe-core: 0 violations on all four child screens; 0 learning-area
controls under 96 px).

| # | What was tested | Result | Note |
| --- | --- | --- | --- |
| 1 | A child can sign in with pictures only — no typing | **Pass** | Tap avatar → tap 3 pictures; wrong PIN resets gently with "Let's try again" and never locks out |
| 2 | One action per screen | **Pass** | Sign-in (pick avatar / tap PIN) → pack list (pick a pack) → card (tap picture → "I said it!") → star |
| 3 | Touch targets ≥ 96 × 96 px in the learning area | **Pass** | Measured in `axe-report.md`: 0 controls under 96 px; picture card 400 × 176 px; PIN keys 108 px tall |
| 4 | Every prompt can be heard aloud | **Pass** | Recorded US-girl narrator clips (`client/public/audio/narrator/*.mp3`, edge-tts `en-US-AnaNeural`) played by `lib/speech.js` `speakPrompt()`: "Hear the question", "Hear the instruction", greetings, "Well done", "Let's try again"; unrecorded text falls back to the browser voice (US female preferred) |
| 5 | No countdown timers, no time pressure | **Pass** | None in the code; the child advances only after "I said it" / a correct choice |
| 6 | A wrong answer is not punished | **Pass (PIN pad)** | Wrong PIN: gentle reset + "Let's try again", no lockout. For activities this is a contract rule for WP4 (`Matching` / `ListenChoose` must call `onAttempt({correct:false})` without a star or red cross) — re-check when WP4 merges |
| 7 | Text contrast and focus visibility | **Pass** | axe-core color-contrast rule: 0 violations; 4 px navy focus ring (`:focus-visible`) on every control |
| 8 | Screen-reader labels on every control | **Pass** | axe-core: 0 violations; emoji-only buttons carry an `aria-label` (e.g. "apple", "I am Aisyah"); `role="status"` live regions announce stars and sync state |

## Narrator pass (2026-12-29)

Windows Narrator (Win + Ctrl + Enter) over the sign-in screen (avatar buttons, picture PIN pad,
"Hear the question") and one flashcard (picture card, Replay, Slow, "I said it!"): every control was
announced with its purpose and label. No confusing or unlabelled items found.

## Lighthouse accessibility

`lighthouse.png` — Chrome DevTools → Lighthouse → Accessibility on the running app: **100 / 100**
(no automated accessibility failures). One capture is kept because no fixes were needed, so there is
no separate before/after pair.

## Touch-target screenshot

`targets.png` — Chrome DevTools → Elements, inspecting the **"I said it!"** button on `/play/1`
(production build `http://localhost:4173`): computed size **727.22 × 96 px** — height 96 px meets the
≥ 96 × 96 px requirement (WCAG 2.5.5).

All WP1 evidence items for this folder are complete: `axe-report.md`, `lighthouse.png`,
`targets.png`, this checklist, and the screen captures in `../screens/`.
