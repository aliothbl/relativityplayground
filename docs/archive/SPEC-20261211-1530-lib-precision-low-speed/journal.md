# Journal — SPEC-20261211-1530

## SNAPSHOT (overwrite — MUST fit in the first 60 lines of the file)

**Last updated:** 2026-12-11 19:07
**Where I am:** implementation done; Python + TS stable difference, mpmath tests, low-speed vectors; all suites green
**Next step:** specctl verify → close → PR → merge after CI
**Last decision:** keep the caller's beta exact (never 1 − (1 − β)) — see LOG 19:08
**Current blocker:** none
**On resume, read:** this SPEC's main.md

### Phases
| # | Description | Status | Updated |
|---|---|---|---|
| 1 | Stable difference in special.py + special.ts | done | 2026-12-11 19:06 |
| 2 | mpmath tests (-k difference) + low-speed vectors (307 cases) | done | 2026-12-11 19:06 |
| 3 | Features docs, verify, close | in progress | 2026-12-11 19:08 |

### Confirmed facts / Likely inferences / Open questions
- fact: 21 `-k difference` tests pass at 1e-12 relative vs mpmath 50 digits (β 1e-9…0.999, gap 0.5…1e-9).
- fact: vectors --check up to date (307 cases); web 410 unit tests + 22 Space Trip e2e pass.
- inference: Space Trip difference row now exact to the digits shown at car speeds.
- question: none

### Key user answers
- "Isso, manda bala" (2026-12-11) — run the loop 1→2→3 autonomously.

### Failed attempts
- none

### Files touched
python/src/relativity_playground/{special,vectors}.py, python/tests/test_precision.py, python/test-vectors.json, web/src/physics/special.ts, docs/features/{lib,web/physics,web/scenarios}.md

### Where I stopped
Before verify/close.

### Sessions (max 5 lines + 1 aggregate)
- 2026-12-11 19:04–19:08 — implemented and tested.

## LOG (append-only — NEVER edit old entries)
<!-- types: activation discovery decision attempt blocker unblock refactor note completion | new entry: specctl log -->

## 2026-12-11 19:04 — [activation] SPEC activated (branch feat/lib-precision-low-speed, base main)

## 2026-12-11 19:07 — [decision] Stable difference and exact beta

difference = earth·β²/(1+√(1−β²)) in Python and TS (helper _beta_and_gap / betaAndGap). Discovery while writing tests: rebuilding β as 1 − (1 − β) from the gap loses ~7 digits at β = 1e-9, so earth itself was off; the helper returns the caller's beta verbatim and only derives β from gap when gap was given. Vectors: TRIP_BETAS gains 1e-9, 1e-7, 4.54e-7 (≈490 km/h), 1e-5 → 307 cases.
⎿ commit 6b74aa9+dirty · 10 files changed, 2298 insertions(+), 839 deletions(-)

## 2026-12-11 19:07 — [note] verify: 3/3 criteria passed (commit `6b74aa9`)

- PASS: Python difference matches mpmath (50 digits) within 1e-12 r…
- PASS: Vectors are current and include low-speed difference cases …
- PASS: TypeScript mirror passes all vectors | verify: `cd web && n…

## 2026-12-11 19:07 — [completion] All 3 criteria verified

Python and TS difference stable (≤1e-12 vs mpmath for β 1e-9…0.999); vectors 307 cases incl. low speeds; web 410 unit + 22 Space Trip e2e green. Features lib, web/physics, web/scenarios updated (scenarios gotcha marked fixed).
⎿ commit 6b74aa9+dirty · 10 files changed, 2298 insertions(+), 839 deletions(-)
