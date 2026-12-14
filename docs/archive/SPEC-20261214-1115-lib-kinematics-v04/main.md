# SPEC-20261214-1115: lib kinematics v04

**Status:** done
**Size:** M
**Owner:** @aliothbl
**Created:** 2026-12-14 11:15
**Activated:** 2026-12-14 11:22
**Completed:** 2026-12-14 11:37
**Paused at:** —
**Final commit:** `5d3a456`
**Keywords:** lib, kinematics, velocity-addition, light-clock, lorentz-transform, simultaneity, causality, beaming, v0.4
**Features:** lib
**Branch:** feat/lib-kinematics-v04
**Program:** didactic-lab
**Workspace:** —
**Origin:** User 2026-12-14 11:13 pasted "Fase 3 — Laboratório didático" (recorded as docs/didactic-lab-spec.md); 11:14 chose deliveries 3A 1-2 · 3B 3-5 · 3C 6-7, Spanish alongside with owner review, clean science-book style, owner reviews for now
**Summary:** Python module `kinematics` (library v0.4) with every Didactic Lab formula: velocity addition, light clock, Lorentz transform of events, simultaneity offset, causal order, beaming — plus their reference vectors.

## Goal

The library stays the reference physics engine: every lab formula lands here first, with property tests and shared test vectors that the TypeScript mirror reuses.

## Scope

**IN:**
- `relativity_playground.kinematics`: `add_velocities(u, v)` (w = (u+v)/(1+uv/c²), exact c for u = c), `light_clock(v, t0)` (γ t0, legs ct0 and vt, hypotenuse ct), `lorentz_event(x, t, v)` → (x′, t′), `simultaneity_offset(length, v)` (Δt′ = γ v L / c² for events simultaneous in the other frame), `interval_class(Δx, Δt)` (timelike/lightlike/spacelike) and `order_can_flip`, `beaming(D)` = D⁴ (bolometric) on top of the existing Doppler factor
- Reference cases of the spec in test vectors (light on train = c exactly; 0.8c ⊕ 0.5c ≈ 0.929c; 300 ⊕ 100 km/h ≈ 400 km/h within 1 nm/s; v = 0.6c → γ = 1.25; 400 m train at 0.5c → front strike ≈ 0.67 µs earlier; timelike order never flips)
- Hypothesis properties: |w| < c for |u|,|v| < c; addition is the tanh of summed rapidities; Lorentz transform preserves the interval; inverse transform round-trips
- Docs page + changelog, version 0.4.0 (PyPI release follows the existing release flow; tag needs the owner's go-ahead)

**OUT:**
- Arbitrary acceleration
- TypeScript (web-kinematics-mirror)

## Invariants

- ALWAYS c from `constants` (exact SI value); NEVER a second definition
- ALWAYS low-speed results within the existing precision guarantee (lib-precision-low-speed: no catastrophic cancellation)

## Implementation

New `python/src/relativity_playground/kinematics.py`, vectors added to the shared vector file the web mirror already reads, tests in `tests/test_kinematics.py`. Low-speed addition computed in a cancellation-free form.

### Data model

| Entity | Fields / change |
|---|---|
| `kinematics` module | add_velocities, light_clock, lorentz_event, simultaneity_offset, interval_class, order_can_flip, beaming |
| test vectors | kinematics section |

## Risks

- Precision at 300 km/h (difference under 1 nm/s) — mitigation: rapidity / expm1-style forms, checked against mpmath in tests

## Success signals

- The web mirror and every lab module get their numbers from one tested source.

## Acceptance criteria

- [x] Every reference case and property test passes (2026-12-14 11:26, commit `7501f38`, verify: exit 0) | verify: `cd python && uv run pytest -q tests/test_kinematics.py`
- [x] Full library suite, Ruff and mypy stay green; version is 0.4.0 (2026-12-14 11:26, commit `7501f38`, verify: exit 0) | verify: `cd python && uv run pytest -q && uv run ruff check && uv run mypy src && grep -q '^version = "0.4.0"' pyproject.toml`
