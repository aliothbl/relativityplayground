# Journal — SPEC-20261211-0903

## SNAPSHOT (overwrite — MUST fit in the first 60 lines of the file)

**Last updated:** 2026-12-11 10:04
**Where I am:** start — nothing done yet
**Next step:** <first concrete step>
**Last decision:** —
**Current blocker:** none
**On resume, read:** this SPEC's main.md

### Phases
| # | Description | Status | Updated |
|---|---|---|---|
| 1 | <phase> | pending | 2026-12-11 10:03 |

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

## 2026-12-11 10:03 — [activation] SPEC activated (branch feat/lib-special-v01, base main)

## 2026-12-11 10:04 — [decision] Contract accepted as drafted; scalars only, Julian year

User: "ativa o lib-special-v01 e começa" — activates the drafted main.md as the contract.
- NumPy array inputs stay OUT for v0.1 (scalars only), as the draft states.
- Year = Julian year (365.25 d); light-year = c × Julian year (IAU), so ly/Julian-year conversions are exact.
- API: every speed-taking function accepts exactly one of beta= or gap= (gap = 1 − β); 1 − β² = gap·(2 − gap) (P-7).
- Build backend hatchling; dev deps pytest, hypothesis, mpmath, astropy (tests only), ruff, mypy.
⎿ commit 2c2e467+dirty · 2 files changed, 2 insertions(+), 73 deletions(-)
