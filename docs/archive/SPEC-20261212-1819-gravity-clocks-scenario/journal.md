# Journal — SPEC-20261212-1819

## SNAPSHOT (overwrite — MUST fit in the first 60 lines of the file)

**Last updated:** 2026-12-12 19:49
**Where I am:** done. All 5 criteria [x]: vitest gravity 23, e2e gravity 9 (3x stable), full suite (lint, 753 unit, 89 e2e), Lighthouse gravity-clocks perf 1 / a11y 1. Screenshots at 360 px checked (black hole edge, GPS combined). Feature docs scenarios.md + shell.md updated.
**Next step:** close → PR → merge after CI.
**Last decision:** "You stay" is measured by your own clock (far = you / rate), so the black hole edge reads 1 hour vs 10 hours; combined mode only for ISS/GPS, against sea level.
**Current blocker:** none
**On resume, read:** this SPEC's main.md

### Phases
| # | Description | Status | Updated |
|---|---|---|---|
| 1 | pure modules + tests | done | 2026-12-12 19:20 |
| 2 | components, page, e2e, Lighthouse | done | 2026-12-12 19:45 |

### Confirmed facts / Likely inferences / Open questions
<!-- anti-hallucination by structure: separate what is KNOWN (verified in code/tests) from what is a GUESS (inferred) from what is OPEN. Never treat an inference as a fact. -->
- fact:
- inference:
- question:

### Key user answers

### Failed attempts

### Files touched

### Where I stopped

### Sessions (max 5 lines + 1 aggregate)

## LOG (append-only — NEVER edit old entries)
<!-- types: activation discovery decision attempt blocker unblock refactor note completion | new entry: specctl log -->

## 2026-12-12 19:01 — [activation] SPEC activated (branch feat/gravity-clocks-scenario, base main)

## 2026-12-12 19:48 — [note] verify: 5/5 criteria passed (commit `d442786`)

- PASS: All 8 places compute through `src/physics`, and the URL rou…
- PASS: Black hole at 1.01 r_s shows a clock rate of 0.0995 and the…
- PASS: Combined mode shows the gravity, speed and net effects for …
- PASS: 360 px: no horizontal scroll, no axe violations, keyboard-o…
- PASS: Lighthouse mobile performance and accessibility ≥ 90 on `/e…

## 2026-12-12 19:49 — [completion] Gravity Clocks scenario

⎿ commit d442786+dirty · 4 files changed, 14 insertions(+), 74 deletions(-)
