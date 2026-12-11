# SPEC-20261211-0903: lib special v01

**Status:** done
**Size:** M
**Owner:** @aliothbl
**Created:** 2026-12-11 09:03
**Activated:** 2026-12-11 10:03
**Completed:** 2026-12-11 11:33
**Paused at:** —
**Final commit:** `61dda61`
**Keywords:** python, special-relativity, lorentz-factor, trip-time, twin-paradox, test-vectors, hypothesis
**Features:** lib
**Branch:** feat/lib-special-v01
**Program:** relativity-playground
**Workspace:** —
**Origin:** product spec `docs/product-spec.md` § Phase 1 (2026-12-11)
**Summary:** Python library core for v0.1 (`python/`): CODATA constants, the special-relativity module and the generator of the shared `test-vectors.json`, tested against the reference cases.

## Goal

Build the reference physics engine that every website number comes from: package `relativity-playground` with the special-relativity formulas of Phase 1, exact and precise near light speed. It also produces `test-vectors.json`, the file the TypeScript mirror must match (P-2).

## Scope

**IN:**
- `python/` uv project, src layout, Python 3.11+, MIT, **no required runtime dependency**
- `constants`: c, light-year, Julian year, km, CODATA values (single module)
- `special`: Lorentz factor from β and from the gap `1 − β`; one-way and round-trip times (Earth frame, traveler); twin ages after a round trip
- Vector generator (`python -m relativity_playground.vectors`): writes `test-vectors.json` with ≥200 cases incl. gaps down to 1e-9 and units ly/km; `--check` fails when the committed file is stale
- pytest reference cases (product spec table, special-relativity rows) + Hypothesis properties (γ ≥ 1, traveler time ≤ Earth time, γ monotonic in β)
- Astropy/mpmath as test-only cross-checks; Ruff + mypy (strict); GitHub Actions job for python (lint, types, tests, vectors --check)

**OUT:**
- `gravity` module (v0.2, Phase 2) and length contraction / Doppler / aberration (v0.3, Phase 3)
- Docs site, notebook, README badges, PyPI publishing → SPEC lib-docs-release
- NumPy array inputs (spec: optional) — scalars only in v0.1 unless confirmed at activation

## Invariants

- NEVER compute 1 − β² as `1 - beta**2`; ALWAYS `(1 - β)(1 + β)` from the stored gap (P-7)
- ALWAYS SI units internally; conversions only at the API edge
- NEVER a required runtime dependency in `pyproject.toml`

## Implementation

Pure functions over floats. Each speed-taking function accepts either `beta` or `gap` (keyword-only, exactly one); `beta` is converted to a gap once. The vector generator calls the public API and records input/expected pairs, so the JSON is the API's own output, pinned by the reference tests.

### Data model

| Entity | Fields / change |
|---|---|
| test-vectors.json | `schema`, `library_version`, `cases[]`: `{ id, fn, input: {...}, expected: {...} }` — deterministic order, no timestamps |

<!-- Alternatives: Decimal/mpmath at runtime — rejected: slower, adds a dependency, floats with the gap trick already reach 1e-12 relative. -->

## Risks

- Year convention mismatch against the reference table — mitigation: Julian year (365.25 d), stated in docs and in the vector schema.
- Precision loss near c — mitigation: gap representation + mpmath cross-check at 50 digits in tests.

## Success signals

- The website mirror can be written purely against `test-vectors.json`, with no question about which number is right.

## Acceptance criteria

- [x] Reference cases pass: γ(99%) ≈ 7.089; Proxima 4.24 ly at 50% → Earth 8.48 y, traveler 7.34 y; at 99% → 4.28 y / 0.60 y; muon at 99.8% → γ ≈ 15.8, ≈35 µs (2026-12-11 11:29, commit `e5095c0`, verify: exit 0) | verify: `cd python && uv run pytest -q tests/test_reference_cases.py`
- [x] Hypothesis properties pass (γ ≥ 1, traveler ≤ Earth, γ monotonic) (2026-12-11 11:29, commit `e5095c0`, verify: exit 0) | verify: `cd python && uv run pytest -q tests/test_properties.py`
- [x] γ at gap 1e-6 and 1e-9 matches mpmath (50 digits) within 1e-12 relative (2026-12-11 11:29, commit `e5095c0`, verify: exit 0) | verify: `cd python && uv run pytest -q -k near_c`
- [x] `test-vectors.json` has ≥200 cases and regenerating it produces no diff (2026-12-11 11:29, commit `e5095c0`, verify: exit 0) | verify: `cd python && uv run python -m relativity_playground.vectors --check`
- [x] Ruff and mypy strict are clean (2026-12-11 11:29, commit `e5095c0`, verify: exit 0) | verify: `cd python && uv run ruff check . && uv run mypy src`
- [x] No required runtime dependency (2026-12-11 11:29, commit `e5095c0`, verify: exit 0) | verify: `cd python && uv run python -c "import tomllib;d=tomllib.load(open('pyproject.toml','rb'));assert not d['project'].get('dependencies')"`
