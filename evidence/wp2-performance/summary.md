# WP2 — Performance Evidence Summary

- **Owner:** Chiew Yee Fan (`wp2-performance`)
- **Quality attribute:** Performance — tap-to-audio feedback under 100 ms (`p95 < 100 ms`) with zero network requests on tap
- **Target:** p95 < 100 ms

## Measurement Result (50 Trials)

| Metric | Value |
| --- | --- |
| Trials | 50 |
| Min | 1 ms |
| Median | 1.3 ms |
| p95 | 1.56 ms *(1.565 ms unrounded in Sheets)* |
| Max | 1.9 ms |
| Target met? | YES (`p95 < 100 ms`) |

## Test Environment

- **Device:** Lenovo LOQ 15AHP10 (Windows 11 Pro)
- **Browser + version:** Helium 0.23.4.1 (Official Build, 64-bit; Chromium 159.0.8154.112)
- **Date:** 2026-12-27
- **App URL:** `http://localhost:4173` (production build via `npm run build && npm run preview`)
- **Network on tap:** 0 requests (verified in DevTools → Network after `All sounds are ready`)

## Files

- `trace.png` — DevTools Performance recording showing click marker (`Pointer` / `Event: click`), audio start (`Event: playing`), `sayit:tap-to-audio:1` measure (`1.32 ms`), UI latency chip (`⚡ tap → sound 1.3 ms`), and browser address bar (`localhost:4173/play/1`)
- `trials.csv` — 50 normal-speed tap trials (`trial,at,cardId,word,latencyMs`)
- Verification: `=MEDIAN(E2:E51)` (`1.3`) and `=PERCENTILE(E2:E51, 0.95)` (`1.565`) in Google Sheets / Excel match `window.__sayitTrials.stats()` (`median: 1.3`, `p95: 1.56`, `min: 1`, `max: 1.9`)
