# Feature: web/physics

**Keywords:** typescript, physics, constants, lorentz-factor, trip-times, twin-ages, dilated-time, test-vectors, mirror, gravity, orbit, weak-field, gps, length-contraction, doppler, aberration, kinematics, velocity-addition, light-clock, lorentz-transform, simultaneity, beaming
**Main files:**
  - web/src/physics/constants.ts
  - web/src/physics/special.ts
  - web/src/physics/curvature.ts, web/src/physics/gravity.ts (+ .test.ts)
  - web/src/physics/index.ts
  - web/src/physics/vectors.test.ts
  - web/src/physics/special.test.ts
  - .github/workflows/physics-sync.yml
**Summary:** Dependency-free TypeScript mirror of the Python library (constants, special relativity incl. visual effects, curvature, gravity) that the website computes with, proven identical by running every case of `python/test-vectors.json` at 1e-9 relative.

## Specs for this feature
### Completed
- SPEC-20261211-0904-web-physics-mirror | 2026-12-11 | `2415623` | TypeScript physics mirror checked against test vectors
- SPEC-20261211-1530-lib-precision-low-speed | 2026-12-11 | `154d41b` | TS mirror uses the stable difference; low-speed vectors
- SPEC-20261211-1832-web-curvature-mirror | 2026-12-11 | `85f077d` | TypeScript curvature mirror + grid helper
- SPEC-20261212-1819-web-gravity-mirror | 2026-12-12 | `a70dc3c` | TypeScript gravity mirror (orbit clocks, weak-field split, GPS drift)
- SPEC-20261212-2101-web-effects-mirror | 2026-12-12 | `27c303f` | TypeScript mirror of length contraction, Doppler, aberration (lib 0.3.0)
- SPEC-20261214-1115-web-kinematics-mirror | 2026-12-14 | (merge commit) | TypeScript mirror of the kinematics module (lib 0.4.0) for the Didactic Lab
### Planned (future/)
- SPEC-20261211-0904-space-trip-scenario | Space Trip UI built on this module | Phase 1

## Current state
`constants.ts`: SPEED_OF_LIGHT, JULIAN_YEAR, LIGHT_YEAR, KILOMETER, ASTRONOMICAL_UNIT + converters (lightYearsToMeters, kilometersToMeters, secondsToYears, yearsToSeconds). `special.ts`: `speedGap`, `lorentzFactor`, `dilatedTime`, `tripTimes(distance, speed, { roundTrip })` → `{ earth, traveler, difference, gamma }` (s), `twinAges(distance, speed, { travelerAge, stayAtHomeAge })` → `{ traveler, stayAtHome }` (Julian years). `Speed = { beta } | { gap }` (exactly one); invalid input throws `PhysicsInputError` (RangeError). `constants.ts` also mirrors gravity: GRAVITATIONAL_CONSTANT (CODATA 2018), IAU 2015 nominal SUN_GM/SUN_RADIUS/EARTH_GM/EARTH_RADIUS, SUN_MASS/EARTH_MASS = GM/G. `curvature.ts` mirrors `relativity_playground.curvature`: `schwarzschildRadius(mass)`, `buchdahlRadius(mass)`, `flammHeight/flammSlope/clockRate/secondsLostPerYear(r, { mass, radius })` (radius null/omitted = black hole; ≤ 9/8 r_s throws), `escapeSpeed(r, { mass })`, `lightBending(b, { mass })`; plus web-only `curvatureGrid(radii, body, { height, rate })` filling preallocated Float32Arrays from the same float64 kernels (NaN inside a horizon; 128×128 < 16 ms in Node). Import from `web/src/physics` (index). `difference` mirrors the Python stable form `earth·β²/(1+root)` and keeps a given `beta` exact (`betaAndGap`). Tests: 514 vector cases (special + curvature; vectors.test.ts maps each Python `fn` to a runner, curvature inputs without `radius` = black hole) + reference/validation/grid tests (544 in src/physics). CI: `physics-sync.yml` runs `vectors --check` then the TS suite on python/ or physics changes; `web.yml` also runs it via `npm test`.

Visual effects in `special.ts` (SPEC-20261212-2101-web-effects-mirror), op-for-op with lib 0.3.0: `contractedLength(length, speed)` = L·√(gap(2−gap)); `dopplerFactor(theta, speed)` (θ in radians, OBSERVER frame, 0 = ahead; denominator 2 sin²(θ/2) + gap·cos θ; > 1 = blueshift); `observedWavelength(wavelength, theta, speed)` = λ/D; `aberrationAngle(theta, speed)` (θ rest frame → θ' ≤ θ, half-angle form, θ = π returned exactly). Note: unlike Python, `theta` is positional and required (no default 0). Angles outside [0, π] throw PhysicsInputError. All 790 vectors run (no PENDING_MIRROR left).

`gravity.ts` (SPEC-20261212-1819-web-gravity-mirror), op-for-op with `gravity.py`: `GPS_ORBIT_RADIUS`, `orbitClockRate(r, {mass})` √(1 − 1.5 r_s/r) (PhysicsInputError at r ≤ 1.5 r_s), `circularOrbitSpeed(r, {mass})`, `weakFieldTerms(r, v, {mass})` → `{gravity, speed, total}` shifts (negative = slower), `driftPerDay(rateA, rateB)` s/day, `gpsDrift()` → `{gravity, speed, net}` µs/day + `positionError` m/day (+45.65 / −7.21 / +38.44, 11.52 km). All 538 vectors have a runner (no PENDING_MIRROR).

`kinematics.ts` (SPEC-20261214-1115-web-kinematics-mirror), op-for-op with `kinematics.py` of lib 0.4.0, exported from `physics/index.ts`: `addVelocities(u, v)` / `newtonShortfall(u, v)` (SIGNED betas, plain numbers — not a `Speed`; u ∈ [−1, 1], light stays exactly ±1), `lightClock(mirrorDistance, speed)` → `{properTick, observedTick, gamma, restLeg, travelLeg, path}`, `lorentzEvent(x, t, speed)` → `[x', t']`, `simultaneityOffset(properLength, speed)` = βL/c, `spacetimeInterval(dx, dt)` (factored), `intervalClass` → `"timelike" | "lightlike" | "spacelike"`, `orderCanFlip`, `beaming(theta, speed)` = D⁴ (theta required, as in dopplerFactor). Its own `betaAndGap` copy (special's is private). `kinematics.test.ts` = the lab spec's reference cases. All 1053 vectors have a runner (PENDING_MIRROR removed again).

## Active architectural decisions
- DEC-20261211-1400-op-for-op [active] (SPEC-20261211-0904-web-physics-mirror) — the TS code repeats the Python operations in the same order (gap from beta, (1 − g)·c, gap·(2 − gap)), so most vectors match bit for bit, not just within 1e-9.
- DEC-20261211-1401-vectors-by-path [active] (SPEC-20261211-0904-web-physics-mirror) — the suite reads `python/test-vectors.json` by relative path; no copy in web/, so there is one source.

## Alternatives considered and rejected
- —

## Gotchas
- SPEC-20261211-0904-web-physics-mirror | Python snake_case vector fields map to camelCase TS options (round_trip → roundTrip, stay_at_home_age → stayAtHomeAge) in vectors.test.ts RUNNERS (2026-12-11 13:59) — a new library function needs a runner there or the schema test fails.
- SPEC-20261211-1530-lib-precision-low-speed | `earth − traveler` cancels when γ ≈ 1 (2026-12-11 19:06) — compute the difference as `earth·β²/(1+√(1−β²))`, same as Python.
- SPEC-20261211-1832-lib-curvature | test-vectors.json held curvature cases without a TS mirror (2026-12-11 19:42) — a temporary `PENDING_MIRROR` list; removed by SPEC-20261211-1832-web-curvature-mirror (2026-12-11 19:50), every `fn` now has a runner.
