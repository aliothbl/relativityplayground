# Feature: lib

**Keywords:** python, relativity-playground, special-relativity, lorentz-factor, trip-time, twin-paradox, test-vectors, constants, pypi, gravity, orbit, weak-field, gps, length-contraction, doppler, aberration
**Main files:**
  - python/src/relativity_playground/constants.py
  - python/src/relativity_playground/special.py
  - python/src/relativity_playground/curvature.py, python/src/relativity_playground/gravity.py
  - python/CHANGELOG.md, python/docs/
  - python/src/relativity_playground/vectors.py
  - python/test-vectors.json
  - python/tests/
  - .github/workflows/python.yml
**Summary:** Pure-Python reference physics engine (`relativity-playground`, 3.11+, zero runtime deps) whose output, frozen in `python/test-vectors.json`, is the single source of truth the website's TypeScript mirror must match to 1e-9.

## Specs for this feature
### Completed
- SPEC-20261211-0903-lib-special-v01 | 2026-12-11 | `e5095c0` | Python library core v0.1 (constants, special, test vectors)
- SPEC-20261211-1530-lib-precision-low-speed | 2026-12-11 | `154d41b` | Stable Earth − traveler difference (no cancellation at low speed)
- SPEC-20261211-1832-lib-curvature | 2026-12-11 | `e852f61` | Curvature module (Schwarzschild), vectors, notebook
- SPEC-20261211-0904-lib-docs-release | 2026-12-12 | `v0.1.0` | Docs site on GitHub Pages, twin paradox notebook, README/LICENSE, 0.1.0 on PyPI via trusted publishing
- SPEC-20261212-1819-lib-gravity-v02 | 2026-12-12 | `v0.2.0` | Gravity module (orbit clocks, weak-field split, GPS drift), 0.2.0 on PyPI
- SPEC-20261212-2101-lib-effects-v03 | 2026-12-12 | `v0.3.0` | Length contraction, Doppler at any angle, aberration; 0.3.0 on PyPI
### Planned (future/)

## Current state
Package lives in `python/` (uv project, hatchling, src layout, `py.typed`). Modules:
- `constants` — SI/IAU exact values: `SPEED_OF_LIGHT`, `JULIAN_YEAR` (365.25 d), `LIGHT_YEAR` (= c × Julian year), `KILOMETER`, `ASTRONOMICAL_UNIT`; converters `light_years_to_meters`, `kilometers_to_meters`, `seconds_to_years`, `years_to_seconds`. Gravity: `GRAVITATIONAL_CONSTANT` (CODATA 2018), IAU 2015 nominal `SUN_GM`, `SUN_RADIUS`, `EARTH_GM`, `EARTH_RADIUS` (equatorial); `SUN_MASS`/`EARTH_MASS` = GM / G.
- `special` — `speed_gap`, `lorentz_factor`, `dilated_time`, `trip_times` → `TripTimes(earth, traveler, difference, gamma)` in seconds, `twin_ages` → `TwinAges(traveler, stay_at_home)` in Julian years (round trip, default ages 20). Visual effects (SPEC-20261212-2101-lib-effects-v03): `contracted_length(L, …)` = L·√(gap(2−gap)); `doppler_factor(theta=0, …)` = √(gap(2−gap)) / (2 sin²(θ/2) + gap·cos θ), i.e. 1/(γ(1 − β cos θ)) with θ the OBSERVER-frame angle from the direction of motion (D > 1 = blueshift; D(0)·D(π) = 1); `observed_wavelength(λ, theta=0, …)` = λ/D; `aberration_angle(theta, …)` = 2·atan(√(gap/(2−gap))·tan(θ/2)), θ = rest-frame angle, θ = π returned exactly; θ' ≤ θ. Angles in radians, validated to [0, π] (ValueError). Identity tested with Hypothesis: D(aberration_angle(θ)) = γ(1 + β cos θ). Every speed argument is keyword-only `beta=` XOR `gap=`. `TripTimes.difference` is computed as `earth·β²/(1+√(1−β²))` (no earth − traveler cancellation; ≤1e-12 relative vs mpmath for β 1e-9…0.999), and a caller's `beta` is used as given (never rebuilt as 1 − (1 − β)).
- `curvature` — one non-rotating spherical body (Schwarzschild), SI, keyword-only `mass=`/`radius=`: `schwarzschild_radius`, `buchdahl_radius` (9/8 r_s), `flamm_height` (Flamm paraboloid outside, spherical cap inside, joined with equal height and slope), `flamm_slope` (∞ at r_s), `clock_rate` (exterior/interior Schwarzschild), `seconds_lost_per_year`, `escape_speed`, `light_bending` (2 r_s/b, weak field). `radius=None` = black hole (r ≥ r_s required); a radius ≤ 9/8 r_s raises ValueError (Buchdahl). Cancellation-free forms: inside height as z(R) − (R²−r²)/(√(a²−R²)+√(a²−r²)); deficit 1−√(1−x) as x/(1+√(1−x)).
- `gravity` (SPEC-20261212-1819-lib-gravity-v02) — SI, keyword-only `mass=`: `orbit_clock_rate` √(1 − 3r_s/(2r)) on a circular Schwarzschild orbit (ValueError at r ≤ 1.5 r_s, the photon sphere), `circular_orbit_speed` √(GM/r), `weak_field_terms(r, v)` → `WeakField(gravity −r_s/(2r), speed −v²/(2c²), total)` (shifts, negative = slower), `drift_per_day(rate_a, rate_b)` = (a − b)·86400 s (exact subtraction by Sterbenz when the rates are within a factor 2), `gps_drift()` → `GpsDrift(gravity, speed, net` in µs/day`, position_error` m/day): +45.65 / −7.21 / +38.44 µs/day and 11.52 km/day (`GPS_ORBIT_RADIUS` 26,560 km, ground at EARTH_RADIUS equatorial, no rotation; textbook 45.7/38.5 uses the mean radius, under 1 µs/day apart).
- `vectors` — `python -m relativity_playground.vectors [--check] [--out]` writes/validates `test-vectors.json` (schema `relativity-playground/test-vectors@1`, 514 cases: lorentz_factor, trip_times, twin_ages, dilated_time + curvature (schwarzschild_radius, buchdahl_radius, flamm_height, flamm_slope, clock_rate, seconds_lost_per_year, escape_speed, light_bending over earth, sun, neutron-star, near-buchdahl and a 10-sun black hole; inputs carry a `body` label); inputs as decimal literals; floats via repr; embeds `library_version`).
Tests (176; `test_special.py` holds the effects tests): reference cases (incl. the Spacetime Fabric table in `test_curvature.py` and the GPS decomposition in `test_gravity.py`), Hypothesis properties, mpmath 50-digit and Astropy cross-checks, vectors freshness. CI `python.yml`: ruff, ruff format, mypy strict (src+tests), pytest, vectors --check on 3.11–3.13. Version `0.3.0` on PyPI (`pip install relativity-playground`); `python/CHANGELOG.md` per release. Vectors: 790 cases including the gravity functions (iss, gps, moon, sea-level, stellar black hole orbits; drift pairs; gps_drift) and the effects functions (contracted_length, doppler_factor, aberration_angle over 9 speeds × 8 angles; observed_wavelength for 500/290/950 nm at 0, π/2, π). Docs pages: quickstart, physics, curvature, gravity ("Clocks in gravity"), effects ("What a traveler sees"), API (special, curvature, gravity, constants). `docs` dependency group (ipykernel, matplotlib, mkdocs-material, mkdocstrings, nbconvert; default group) — same hunks as the lib-docs-release branch. `notebooks/spacetime_well.ipynb` (3D wells: Earth ×10⁴, neutron star, black hole). `docs/curvature.md` = physics notes + `::: relativity_playground.curvature` API; it is in the MkDocs nav. Release: `.github/workflows/release.yml` on tag `v<version>` (the tag must equal the pyproject version): tests → build → TestPyPI → PyPI by trusted publishing (environments `testpypi`/`pypi`, pending publishers registered 2026-12-12; never a token, R.15). Docs: `.github/workflows/docs.yml` builds strict on every PR and deploys GitHub Pages from main only when the repo is public (Pages source = GitHub Actions) → https://aliothbl.github.io/relativityplayground/. Gotcha: on this dev machine `python3 -m venv` fails (no python3.12-venv); use `uv venv`.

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
- SPEC-20261211-1832-lib-curvature | The naive inside height C − √(a²−r²) loses ~9 digits for the Earth (C ~1e11 m, result ~1e2 m) (2026-12-11 19:40) — use the difference-of-roots form; `test_naive_inside_height_would_cancel_but_ours_does_not`.
- SPEC-20261211-1832-lib-curvature | Comparing at the horizon against an mpmath r_s recomputed from G·M fails (r = float r_s is not the mp horizon) (2026-12-11 19:41) — build the mp reference from the float r_s.
- SPEC-20261212-1819-lib-gravity-v02 | `ruff format` also formats Python code blocks in docs/*.md (2026-12-12 18:35) — no hand-aligned trailing comments in examples; run `uv run ruff format .` before pushing.
- SPEC-20261212-1819-lib-gravity-v02 | Adding a vector function breaks the web `vectors.test.ts` until its TS mirror exists (2026-12-12 18:29) — list it in `PENDING_MIRROR` (explicit, temporary); the mirror SPEC empties it.
- SPEC-20261212-1819-lib-gravity-v02 | A just-published version can be missing from the PyPI simple index for a minute (2026-12-12 18:45) — `uv pip install --refresh` retry; the JSON API shows it first.
