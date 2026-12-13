# Journal — SPEC-20261212-2101

## SNAPSHOT (overwrite — MUST fit in the first 60 lines of the file)

**Last updated:** 2026-12-12 23:42
**Where I am:** all 4 criteria [x] at f1990da. Feature doc web/scenarios.md updated (R.7). Closing.
**Next step:** close, PR, merge, check production; next SPEC effects-spacetime-diagram (optional).
**Last decision:** drift = slow roll around the direction of travel, not outward streaming (streaming would make the 30° count jitter, breaking "readout and picture from one model").
**Current blocker:** none
**On resume, read:** this SPEC's main.md

### Phases
| # | Description | Status | Updated |
|---|---|---|---|
| 1 | random.ts + sky.ts + tests | done | 2026-12-12 23:25 |
| 2 | StarfieldView (canvas, rAF loop, IO), AberrationExplain, Stars tab, messages | done | 2026-12-12 23:33 |
| 3 | e2e + fps (loop, reduced motion, off-screen), screenshots 50%/99% | done | 2026-12-12 23:43 |

### Confirmed facts / Likely inferences / Open questions
- fact: at rest the model's 30° share is within 2% of 6.70%; at 99% 1,404/1,500 (94%).
- fact: Canvas 2D 59.9 fps median at ×4 throttling with 1,500 stars → no WebGL.
- fact: full suites green (vitest 1057, Playwright 117).
- question: —

### Key user answers
- 23:17 "Sim, manda bala"

### Failed attempts
- A Python edit of doppler.ts imports silently missed (prettier had reformatted the import); fixed by hand.
- TeX `\;` escaping in a template literal went through several broken edits (one regex added `\;` at every line end); restored and lint-clean.
- Stale `astro preview` on 4329 again (pkill exit 144); now killed by port.

### Files touched
web/src/scenarios/effects/{random,sky}.ts (+sky.test.ts), doppler.ts, web/src/components/effects/{StarfieldView,AberrationExplain,SeeIt}.tsx, state.ts, en.json, tests/{space-trip,fps}.spec.ts

### Where I stopped
Closing.

### Sessions (max 5 lines + 1 aggregate)
- 2026-12-12 23:17–23:45 implement + close

## LOG (append-only — NEVER edit old entries)
<!-- types: activation discovery decision attempt blocker unblock refactor note completion | new entry: specctl log -->

## 2026-12-12 23:17 — [activation] SPEC activated (branch feat/effects-aberration, base main)

## 2026-12-12 23:37 — [note] verify: 4/4 criteria passed (commit `f1990da`)

- PASS: The Stars tab draws the starfield; at 0% about 6.7% of star…
- PASS: The sky model is deterministic for a seed, the aberrated an…
- PASS: The visual has a one-sentence caption and a Why? drawer wit…
- PASS: The animated starfield holds ≥ 55 fps median under ×4 CPU t…

## 2026-12-12 23:42 — [decision] Drift is a roll, not outward streaming

⎿ commit f1990da+dirty · 3 files changed, 34 insertions(+), 14 deletions(-)

## 2026-12-12 23:42 — [decision] Canvas 2D, no WebGL

⎿ commit f1990da+dirty · 3 files changed, 38 insertions(+), 14 deletions(-)

## 2026-12-12 23:42 — [completion] Stars tab done

⎿ commit f1990da+dirty · 3 files changed, 42 insertions(+), 14 deletions(-)
