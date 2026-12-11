# Feature: lib

**Keywords:** python, relativity-playground, special-relativity, lorentz-factor, trip-time, twin-paradox, test-vectors, constants, pypi
**Main files:**
  - python/src/relativity_playground/constants.py
  - python/src/relativity_playground/special.py
  - python/src/relativity_playground/vectors.py
  - python/test-vectors.json
  - python/tests/
  - .github/workflows/python.yml
**Summary:** Pure-Python reference physics engine (`relativity-playground`, 3.11+, zero runtime deps) whose output, frozen in `python/test-vectors.json`, is the single source of truth the website's TypeScript mirror must match to 1e-9.

## Specs for this feature
### Completed
- SPEC-20261211-0903-lib-special-v01 | 2026-12-11 | `e5095c0` | Python library core v0.1 (constants, special, test vectors)
- SPEC-20261211-1530-lib-precision-low-speed | 2026-12-11 | `154d41b` | Stable Earth − traveler difference (no cancellation at low speed)
### Planned (future/)
- SPEC-20261211-0904-lib-docs-release | lib docs release | docs site, notebook, PyPI 0.1.0

## Current state
Package lives in `python/` (uv project, hatchling, src layout, `py.typed`). Modules:
- `constants` — SI/IAU exact values: `SPEED_OF_LIGHT`, `JULIAN_YEAR` (365.25 d), `LIGHT_YEAR` (= c × Julian year), `KILOMETER`, `ASTRONOMICAL_UNIT`; converters `light_years_to_meters`, `kilometers_to_meters`, `seconds_to_years`, `years_to_seconds`.
- `special` — `speed_gap`, `lorentz_factor`, `dilated_time`, `trip_times` → `TripTimes(earth, traveler, difference, gamma)` in seconds, `twin_ages` → `TwinAges(traveler, stay_at_home)` in Julian years (round trip, default ages 20). Every speed argument is keyword-only `beta=` XOR `gap=`. `TripTimes.difference` is computed as `earth·β²/(1+√(1−β²))` (no earth − traveler cancellation; ≤1e-12 relative vs mpmath for β 1e-9…0.999), and a caller's `beta` is used as given (never rebuilt as 1 − (1 − β)).
- `vectors` — `python -m relativity_playground.vectors [--check] [--out]` writes/validates `test-vectors.json` (schema `relativity-playground/test-vectors@1`, 227 cases over lorentz_factor, trip_times, twin_ages, dilated_time; inputs as decimal literals; floats via repr; embeds `library_version`).
Tests (36): reference cases, Hypothesis properties, mpmath 50-digit and Astropy cross-checks, vectors freshness. CI `python.yml`: ruff, ruff format, mypy strict (src+tests), pytest, vectors --check on 3.11–3.13. Version `0.1.0.dev0`.

## Active architectural decisions
- DEC-20261211-1004-gap-api [active] (SPEC-20261211-0903-lib-special-v01) — speeds accepted as `beta` or `gap = 1 − β`; 1 − β² computed as gap·(2 − gap). Trade-off: two ways to pass a speed, but full precision down to gap 1e-12.
- DEC-20261211-1004-julian-year [active] (SPEC-20261211-0903-lib-special-v01) — all "years" are Julian (365.25 d), light-year = c × Julian year (IAU), so ly ↔ year conversions are exact.
- DEC-20261211-1004-vectors-are-output [active] (SPEC-20261211-0903-lib-special-v01) — vectors are generated from the public API and pinned by reference tests; any expected-value change shows up as a diff in `test-vectors.json`.

## Alternatives considered and rejected
- SPEC-20261211-0903-lib-special-v01 | Decimal/mpmath at runtime — rejected at 2026-12-11 10:04. Slower, adds a dependency; floats with the gap form already reach 1e-12 relative.

## Gotchas
- SPEC-20261211-0903-lib-special-v01 | `1/sqrt(1 - beta*beta)` at gap 1e-9 is off by > 1e-9 relative (2026-12-11 11:29) — always go through `speed_gap`/the gap form; test_precision guards it.
- SPEC-20261211-0903-lib-special-v01 | bumping `__version__` makes `test-vectors.json` stale (it embeds `library_version`) (2026-12-11 11:29) — regenerate and commit vectors with every version bump.
- SPEC-20261211-1530-lib-precision-low-speed | `earth − traveler` lost up to 1.7% at β = 1e-7 (0.15% at 490 km/h), and rebuilding β as `1 − gap` lost ~7 more digits at tiny β (2026-12-11 19:06) — use the β²/(1+√(1−β²)) form and keep the caller's β exact; tests in `test_precision.py` (`-k difference`).
