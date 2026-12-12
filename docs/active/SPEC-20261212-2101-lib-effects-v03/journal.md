# Journal — SPEC-20261212-2101

## SNAPSHOT (overwrite — MUST fit in the first 60 lines of the file)

**Last updated:** 2026-12-12 21:44
**Where I am:** all 5 criteria [x]. 0.3.0 published (release run 49035806532: build, testpypi, pypi success; clean-venv install from PyPI prints 0.3.0 / 0.598). docs/features/lib.md updated (R.7). Closing.
**Next step:** close, merge PR #29; next SPEC web-effects-mirror.
**Last decision:** 21:41 user: "pode enviar a tag" → v0.3.0 pushed at 9cb7583.
**Current blocker:** none
**On resume, read:** this SPEC's main.md

### Phases
| # | Description | Status | Updated |
|---|---|---|---|
| 1 | special: four effects functions, tests, vectors, docs | done | 2026-12-12 21:36 |
| 2 | release 0.3.0 to PyPI | done | 2026-12-12 21:47 |

### Confirmed facts / Likely inferences / Open questions
- fact: Doppler uses the observer-frame angle; aberration takes the rest-frame angle; D(θ') = γ(1+β cos θ) holds to 1e-9 (Hypothesis).
- fact: 4.24 ly at 0.99 → 0.598 ly; 500 nm at 0.5 → 288.7 ahead / 866.0 behind; side star at 0.99 → 8.1°.
- fact: the web vector test lists the four functions in PENDING_MIRROR until web-effects-mirror.
- inference: —
- question: —

### Key user answers
- 21:29 "Merge feito, pode seguir com a lib-effects-v03"
- 21:41 "pode enviar a tag"

### Failed attempts
- First `verify` ran before committing and stamped the main commit b936cca; criteria reset and re-verified at 337ccc9.
- PyPI simple index lagged right after publish (same as 0.2.0); `uv pip install --refresh` retry worked.

### Files touched
python/src/relativity_playground/{special,__init__,vectors}.py, python/tests/{test_special,test_vectors}.py, python/test-vectors.json, python/docs/effects.md, docs/index.md, mkdocs.yml, README.md, CHANGELOG.md, pyproject.toml, web/src/physics/vectors.test.ts

### Where I stopped
Closing.

### Sessions (max 5 lines + 1 aggregate)
- 2026-12-12 21:30–21:47 implement + release

## LOG (append-only — NEVER edit old entries)
<!-- types: activation discovery decision attempt blocker unblock refactor note completion | new entry: specctl log -->

## 2026-12-12 21:30 — [activation] SPEC activated (branch feat/lib-effects-v03, base main)

## 2026-12-12 21:35 — [note] verify: 4/5 criteria passed (commit `b936cca`)

- PASS: The new `special` functions pass unit and Hypothesis proper…
- PASS: Proxima ruler: 4.24 ly at 99% of c contracts to 0.60 ly (2 …
- PASS: The test vectors include the effects cases and are fresh | …
- PASS: ruff, mypy --strict and the docs build are clean | verify: …
- FAIL: `relativity-playground==0.3.0` is on PyPI | verify: `curl -…

## 2026-12-12 21:35 — [note] verify: 4/5 criteria passed (commit `337ccc9`)

- PASS: The new `special` functions pass unit and Hypothesis proper…
- PASS: Proxima ruler: 4.24 ly at 99% of c contracts to 0.60 ly (2 …
- PASS: The test vectors include the effects cases and are fresh | …
- PASS: ruff, mypy --strict and the docs build are clean | verify: …
- FAIL: `relativity-playground==0.3.0` is on PyPI | verify: `curl -…

## 2026-12-12 21:41 — [note] Implementation done, awaiting tag go-ahead

⎿ commit f7056f5

## 2026-12-12 21:43 — [note] verify: 1/1 criteria passed (commit `9cb7583`)

- PASS: `relativity-playground==0.3.0` is on PyPI | verify: `curl -…

## 2026-12-12 21:44 — [completion] 0.3.0 released to PyPI

⎿ commit 9cb7583+dirty · 3 files changed, 27 insertions(+), 13 deletions(-)
