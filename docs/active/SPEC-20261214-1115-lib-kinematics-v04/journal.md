# Journal — SPEC-20261214-1115

## SNAPSHOT (overwrite — MUST fit in the first 60 lines of the file)

**Last updated:** 2026-12-14 11:27
**Where I am:** start — nothing done yet
**Next step:** <first concrete step>
**Last decision:** —
**Current blocker:** none
**On resume, read:** this SPEC's main.md

### Phases
| # | Description | Status | Updated |
|---|---|---|---|
| 1 | <phase> | pending | 2026-12-14 11:22 |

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

## 2026-12-14 11:22 — [activation] SPEC activated (branch feat/lib-kinematics-v04, base main)

## 2026-12-14 11:26 — [note] verify: 2/2 criteria passed (commit `7501f38`)

- PASS: Every reference case and property test passes | verify: `cd…
- PASS: Full library suite, Ruff and mypy stay green; version is 0.…

## 2026-12-14 11:27 — [completion] kinematics module, 0.4.0, vectors, docs

python/src/relativity_playground/kinematics.py: add_velocities (signed betas; u = ±1 → exactly ±1), newton_shortfall (no cancellation), light_clock → LightClock (Pythagoras legs), lorentz_event, simultaneity_offset (= βL/c with L = train rest length; the contract's "γvL/c²" is the same with the platform-frame length L/γ — the spec's reference 400 m @ 0.5c → 0.667 µs holds), spacetime_interval (factored, m²), interval_class, order_can_flip, beaming (= D⁴). Exported; version 0.4.0 (pyproject + __version__ + uv.lock).
tests/test_kinematics.py: every spec reference case + mpmath shortfall + Hypothesis (|w| < c, rapidities, symmetry, interval invariance, round-trip). First run: the low-speed test compared w to 400 km/h at rel 1e-15 and failed by the real relativistic shortfall (2.9 pm/s) — rewritten to the spec's own bound (|w − 400 km/h| < 1 nm/s).
Vectors 790 → 1053 (kinematics section); test_vectors lists the new fns; web/src/physics/vectors.test.ts gets PENDING_MIRROR (same pattern as lib-effects-v03) until SPEC web-kinematics-mirror.
Docs page kinematics.md (nav + API), CHANGELOG 0.4.0, mkdocs --strict ok. pytest 227, ruff, format, mypy clean; web vitest 1107. Criteria 1–2 verify PASS. Feature lib.md updated.
Open: PyPI release v0.4.0 (tag needs the owner's go-ahead, in scope).
⎿ commit 7501f38+dirty · 18 files changed, 3838 insertions(+), 33 deletions(-)
