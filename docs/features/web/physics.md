# Feature: web/physics

**Keywords:** typescript, physics, constants, lorentz-factor, trip-times, twin-ages, dilated-time, test-vectors, mirror
**Main files:**
  - web/src/physics/constants.ts
  - web/src/physics/special.ts
  - web/src/physics/index.ts
  - web/src/physics/vectors.test.ts
  - web/src/physics/special.test.ts
  - .github/workflows/physics-sync.yml
**Summary:** Dependency-free TypeScript mirror of the Python library (constants + special relativity) that the website computes with, proven identical by running every case of `python/test-vectors.json` at 1e-9 relative.

## Specs for this feature
### Completed
- SPEC-20261211-0904-web-physics-mirror | 2026-12-11 | `2415623` | TypeScript physics mirror checked against test vectors
- SPEC-20261211-1530-lib-precision-low-speed | 2026-12-11 | `154d41b` | TS mirror uses the stable difference; low-speed vectors
- SPEC-20261211-1832-web-curvature-mirror | 2026-12-11 | `85f077d` | TypeScript curvature mirror + grid helper
### Planned (future/)
- SPEC-20261211-0904-space-trip-scenario | Space Trip UI built on this module | Phase 1

## Current state
`constants.ts`: SPEED_OF_LIGHT, JULIAN_YEAR, LIGHT_YEAR, KILOMETER, ASTRONOMICAL_UNIT + converters (lightYearsToMeters, kilometersToMeters, secondsToYears, yearsToSeconds). `special.ts`: `speedGap`, `lorentzFactor`, `dilatedTime`, `tripTimes(distance, speed, { roundTrip })` → `{ earth, traveler, difference, gamma }` (s), `twinAges(distance, speed, { travelerAge, stayAtHomeAge })` → `{ traveler, stayAtHome }` (Julian years). `Speed = { beta } | { gap }` (exactly one); invalid input throws `PhysicsInputError` (RangeError). `constants.ts` also mirrors gravity: GRAVITATIONAL_CONSTANT (CODATA 2018), IAU 2015 nominal SUN_GM/SUN_RADIUS/EARTH_GM/EARTH_RADIUS, SUN_MASS/EARTH_MASS = GM/G. `curvature.ts` mirrors `relativity_playground.curvature`: `schwarzschildRadius(mass)`, `buchdahlRadius(mass)`, `flammHeight/flammSlope/clockRate/secondsLostPerYear(r, { mass, radius })` (radius null/omitted = black hole; ≤ 9/8 r_s throws), `escapeSpeed(r, { mass })`, `lightBending(b, { mass })`; plus web-only `curvatureGrid(radii, body, { height, rate })` filling preallocated Float32Arrays from the same float64 kernels (NaN inside a horizon; 128×128 < 16 ms in Node). Import from `web/src/physics` (index). `difference` mirrors the Python stable form `earth·β²/(1+root)` and keeps a given `beta` exact (`betaAndGap`). Tests: 514 vector cases (special + curvature; vectors.test.ts maps each Python `fn` to a runner, curvature inputs without `radius` = black hole) + reference/validation/grid tests (544 in src/physics). CI: `physics-sync.yml` runs `vectors --check` then the TS suite on python/ or physics changes; `web.yml` also runs it via `npm test`.

## Active architectural decisions
- DEC-20261211-1400-op-for-op [active] (SPEC-20261211-0904-web-physics-mirror) — the TS code repeats the Python operations in the same order (gap from beta, (1 − g)·c, gap·(2 − gap)), so most vectors match bit for bit, not just within 1e-9.
- DEC-20261211-1401-vectors-by-path [active] (SPEC-20261211-0904-web-physics-mirror) — the suite reads `python/test-vectors.json` by relative path; no copy in web/, so there is one source.

## Alternatives considered and rejected
- —

## Gotchas
- SPEC-20261211-0904-web-physics-mirror | Python snake_case vector fields map to camelCase TS options (round_trip → roundTrip, stay_at_home_age → stayAtHomeAge) in vectors.test.ts RUNNERS (2026-12-11 13:59) — a new library function needs a runner there or the schema test fails.
- SPEC-20261211-1530-lib-precision-low-speed | `earth − traveler` cancels when γ ≈ 1 (2026-12-11 19:06) — compute the difference as `earth·β²/(1+√(1−β²))`, same as Python.
- SPEC-20261211-1832-lib-curvature | test-vectors.json held curvature cases without a TS mirror (2026-12-11 19:42) — a temporary `PENDING_MIRROR` list; removed by SPEC-20261211-1832-web-curvature-mirror (2026-12-11 19:50), every `fn` now has a runner.
