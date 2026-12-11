# Journal — SPEC-20261211-0903

## SNAPSHOT (overwrite — MUST fit in the first 60 lines of the file)

**Last updated:** 2026-12-11 11:32
**Where I am:** implementation done, 6/6 criteria verified (commit e5095c0); awaiting the user's close decision
**Next step:** `close --dry`, feature doc docs/features/lib.md (R.7), [completion], then close
**Last decision:** contract accepted as drafted; scalars only, Julian year, gap-based API
**Current blocker:** none
**On resume, read:** this SPEC's main.md

### Phases
| # | Description | Status | Updated |
|---|---|---|---|
| 1 | Package skeleton (uv, hatchling, ruff, mypy strict) | done | 2026-12-11 11:29 |
| 2 | constants + special (gap API) | done | 2026-12-11 11:29 |
| 3 | vectors generator + test-vectors.json (227 cases) | done | 2026-12-11 11:29 |
| 4 | Tests: reference, Hypothesis, mpmath/Astropy precision, vectors | done | 2026-12-11 11:29 |
| 5 | CI job python.yml (3.11–3.13) + manifest commands | done | 2026-12-11 11:29 |
| 6 | Close | pending | 2026-12-11 11:29 |

### Confirmed facts / Likely inferences / Open questions
<!-- anti-hallucination by structure: separate what is KNOWN (verified in code/tests) from what is a GUESS (inferred) from what is OPEN. Never treat an inference as a fact. -->
- fact: 36 tests pass; naive 1/sqrt(1-β·β) at gap 1e-9 errs > 1e-9 relative, the gap form < 1e-12 (test_precision)
- fact: γ(99.9999%) = 707.1…; Proxima 99% → 4.28 y / 0.60 y; Astropy lyr/yr/au equal our constants
- inference: CI workflow is untested on GitHub (no remote yet)
- question: version string stays 0.1.0.dev0 until lib-docs-release bumps it (vectors embed it → regenerate then)

### Key user answers
- "ativa o lib-special-v01 e começa" (2026-12-11) — draft contract accepted

### Failed attempts

### Files touched
- python/ (pyproject.toml, uv.lock, README.md, src/relativity_playground/{__init__,constants,special,vectors}.py, tests/*, test-vectors.json)
- .github/workflows/python.yml, .gitignore, docs/.spec-system.json (commands)

### Where I stopped
All criteria [x]; nothing pending in code.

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

## 2026-12-11 11:29 — [note] verify: 6/6 criteria passed (commit `e5095c0`)

- PASS: Reference cases pass: γ(99%) ≈ 7.089; Proxima 4.24 ly at 50…
- PASS: Hypothesis properties pass (γ ≥ 1, traveler ≤ Earth, γ mono…
- PASS: γ at gap 1e-6 and 1e-9 matches mpmath (50 digits) within 1e…
- PASS: `test-vectors.json` has ≥200 cases and regenerating it prod…
- PASS: Ruff and mypy strict are clean | verify: `cd python && uv r…
- PASS: No required runtime dependency | verify: `cd python && uv r…

## 2026-12-11 11:32 — [completion] Library core v0.1 delivered: constants, special (gap API), 227 test vectors, 36 tests, python CI

⎿ commit e5095c0+dirty · 2 files changed, 33 insertions(+), 14 deletions(-)
