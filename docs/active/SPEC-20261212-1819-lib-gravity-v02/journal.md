# Journal — SPEC-20261212-1819

## SNAPSHOT (overwrite — MUST fit in the first 60 lines of the file)

**Last updated:** 2026-12-12 18:29
**Where I am:** implementation done (commit f8b1c3c): gravity.py, 27 tests, 538 vectors, docs/gravity.md, README, CHANGELOG, version 0.2.0. Criteria 1–5 [x]. Web vectors.test.ts lists the 5 gravity fns in PENDING_MIRROR (precedent from lib-curvature; web-gravity-mirror empties it).
**Next step:** push + draft PR, CI green → ask the user's go-ahead for tag v0.2.0 (release.yml: testpypi → pypi) → verify criterion 6 → update docs/features/lib.md (R.7) → close → merge.
**Last decision:** 18:28 drift_per_day takes rates (exact subtraction by Sterbenz when within a factor 2); gps_drift is computed from the weak-field terms directly (no cancellation).
**Current blocker:** tag v0.2.0 needs the user's go-ahead (outward)
**On resume, read:** this SPEC's main.md

### Phases
| # | Description | Status | Updated |
|---|---|---|---|
| 1 | gravity module, tests, vectors, docs | done | 2026-12-12 18:30 |
| 2 | release 0.2.0 to PyPI | waiting go-ahead | 2026-12-12 18:30 |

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

## 2026-12-12 18:25 — [activation] SPEC activated (branch feat/lib-gravity-v02, base main)

## 2026-12-12 18:28 — [note] verify: 4/6 criteria passed (commit `f8b1c3c`)

- PASS: `gravity` functions pass unit and Hypothesis property tests…
- PASS: GPS drift matches the textbook decomposition within 1 µs/da…
- PASS: Black hole edge: r = 1.01 r_s gives clock rate 0.0995 (3 s.…
- PASS: The test vectors include the gravity cases and are fresh | …
- FAIL: ruff, mypy --strict and the docs build are clean | verify: …
- FAIL: `relativity-playground==0.2.0` is on PyPI | verify: `curl -…

## 2026-12-12 18:28 — [attempt] Criterion 5 verify fixed: mypy needs its targets

⎿ commit f8b1c3c+dirty · 2 files changed, 15 insertions(+), 6 deletions(-)

## 2026-12-12 18:28 — [note] verify: 1/2 criteria passed (commit `f8b1c3c`)

- PASS: ruff, mypy --strict and the docs build are clean | verify: …
- FAIL: `relativity-playground==0.2.0` is on PyPI | verify: `curl -…

## 2026-12-12 18:29 — [completion] gravity module, tests, vectors, docs, v0.2.0

⎿ commit f8b1c3c+dirty · 2 files changed, 30 insertions(+), 11 deletions(-)
