# Journal — SPEC-20261212-1819

## SNAPSHOT (overwrite — MUST fit in the first 60 lines of the file)

**Last updated:** 2026-12-12 18:44
**Where I am:** all 6 criteria [x]. 0.2.0 published (release run 49017644650: build, testpypi, pypi success; clean-venv install from PyPI prints 0.2.0 / 38.4377). docs/features/lib.md updated (R.7). Closing.
**Next step:** close → push → mark PR #22 ready → merge after CI.
**Last decision:** 18:40 user: "pode enviar a tag" → v0.2.0 pushed at 1daaa05.
**Current blocker:** none
**On resume, read:** this SPEC's main.md

### Phases
| # | Description | Status | Updated |
|---|---|---|---|
| 1 | gravity module, tests, vectors, docs | done | 2026-12-12 18:30 |
| 2 | release 0.2.0 to PyPI | done | 2026-12-12 18:48 |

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

## 2026-12-12 18:42 — [note] verify: 1/1 criteria passed (commit `1daaa05`)

- PASS: `relativity-playground==0.2.0` is on PyPI | verify: `curl -…

## 2026-12-12 18:44 — [completion] 0.2.0 released to PyPI

⎿ commit 1daaa05+dirty · 3 files changed, 20 insertions(+), 9 deletions(-)
