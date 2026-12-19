# WP1 — Accessibility scan (axe-core, WCAG 2.1/2.2 A + AA + best-practice)

Scanned: 2026-12-19T10:41:21.944Z · Microsoft Edge (headless) · http://localhost:4173
Branch: `main` (leader skeleton — WP1 screens only)

| Screen | Rule violations | Rules passed | Needs review |
| --- | --- | --- | --- |
| Sign-in screen (/) | 0 | 31 | 1 |
| Picture-PIN pad (/) | 0 | 34 | 1 |
| Pack list (/packs) | 0 | 31 | 2 |
| Flashcard player (/play/1) | 0 | 29 | 2 |

**Total violations: 0**

## Sign-in screen (/)
No violations found.

## Picture-PIN pad (/)
No violations found.

## Pack list (/packs)
No violations found.

## Flashcard player (/play/1)
No violations found.

## Touch-target audit on child screens

Requirement: every child-facing control in the learning area is at least 96 × 96 CSS px (WCAG 2.5.5 AAA).

- Pack list controls under 96 px in either dimension: none
- Flashcard player controls under 96 px in either dimension: none
- Picture card rendered size: 400 × 176 px

Note: the audits cover the learning area only. The top bar (brand link, “Switch” button) is navigation chrome with a 44 px minimum.
