# Journal — SPEC-20261214-1115

## SNAPSHOT (overwrite — MUST fit in the first 60 lines of the file)

**Last updated:** 2026-12-14 12:05
**Where I am:** DONE — 2/2 criteria [x]; 0.4.0 on PyPI (run 49287200478). Closing on feat/lib-kinematics-v04.
**Next step:** close → PR → merge; next node SPEC-20261214-1115-web-kinematics-mirror (empties PENDING_MIRROR in web/src/physics/vectors.test.ts).
**Last decision:** simultaneity_offset takes the train REST length (βL/c); owner go-ahead for the v0.4.0 tag.
**Current blocker:** none
**On resume, read:** digest.md

### Phases
| # | Description | Status | Updated |
|---|---|---|---|
| 1 | kinematics.py + tests + vectors + docs | done | 2026-12-14 11:50 |
| 2 | PyPI release v0.4.0 | done | 2026-12-14 12:03 |

### Confirmed facts / Likely inferences / Open questions
- fact: pytest 227, ruff/format/mypy clean, mkdocs --strict ok, web vitest 1107; vectors 1053.
- fact: 300 ⊕ 100 km/h falls short of Newton by 2.9e-12 m/s (real physics, not rounding).
- inference: the TS mirror can reuse the same factored forms and pass at 1e-9.
- question: none.

### Key user answers
- 2026-12-14 11:20 "Sim, ativa o lib-kinematics-v04"; PyPI: "Publicar agora".

### Failed attempts
- Low-speed test at rel 1e-15 vs 400 km/h failed by the true shortfall; bound changed to the spec's < 1 nm/s.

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

## 2026-12-14 11:37 — [completion] 0.4.0 published to PyPI

Owner go-ahead 2026-12-14 (question "Posso publicar relativity-playground 0.4.0 no PyPI?" → "Publicar agora"). Tag v0.4.0 on 5d3a456; release run 49287200478: build, testpypi, pypi success. Clean uv venv: pip install relativity-playground==0.4.0 → __version__ 0.4.0, add_velocities(0.5, 0.8) = 0.929, add_velocities(1.0, 0.8) = 1.0.
⎿ commit 5d3a456
