# Techspec — SPEC-20261211-1832-fabric-light-orbits

Requirements: this SPEC's `main.md`; source `docs/spacetime-fabric-spec.md` § User experience (Light and orbits), Physics, Milestone 3. Builds on the Real-shape page (`docs/features/web/scenarios.md` § Spacetime Fabric).

## Decisions (main.md asks the techspec to decide)
- **Light: weak-field angle, one source for number and path.** The number shown is `lightBending(b, {mass})` from `web/src/physics` (invariant). The drawn ray is a hyperbola with focus at the object whose total deflection is the same angle, times a stated display factor 10^k (k = 0 when the angle is already ≥ 10°; otherwise the smallest k that makes it ≥ 10°, drawn angle capped at 120°). So path and number cannot disagree: both come from one δ, and the factor is printed ("bend drawn × 10^k"). No geodesic integrator in the library (scope OUT keeps strong-field orbits out).
- **Exact strong-field facts kept honest:** for a black hole, b < b_crit = (3√3/2) r_s is captured (drawn into the horizon, no angle). When 2 r_s/b > 0.1 rad a caveat says the real bending close to a compact object is larger than the weak-field value. A ray with b below a star's radius hits the surface.
- **Marble: Newtonian conic (weak-field orbit), labelled as such.** Launched tangentially at distance d with speed f × circular speed √(GM/d), f ∈ [0.3, 1.8]. Outcome: orbit (e < 1; period 2π√(a³/GM) shown), escape (e ≥ 1), hits the surface (periapsis < R) or, for a black hole, falls in (angular momentum per mass h < 2 r_s c, the Schwarzschild capture limit L < 4GM/c).
- **Where it is drawn:** a "Light and orbits" panel in the Real view with its own top-down SVG (object disc or horizon, path, start marker), so it works the same with 3D, SVG fallback, reduced motion and no WebGL. Not drawn on the 3D sheet (keeps the 3D chunk untouched).
- **Animation:** Launch draws the path progressively (stroke-dashoffset, ~1.5 s, rAF); reduced motion draws the final path at once (AC-2).

## Architecture
- `web/src/scenarios/fabric/launch.ts` (pure): `distanceFromPosition/positionFromDistance` (log, extent → surface or r_s), `lightPath(body, b)` → {deflection, drawnDeflection, factorExp, outcome: pass|captured|hits, caveat, points}, `marblePath(body, d, f)` → {outcome: orbit|escape|hits|captured, periodS, points}; points in units of the panel (extent = 1).
- State: `FabricState` + `launch: {kind: "light" | "marble", d: 0–1 slider position, f} | null`. URL v=1 additive: `l=light|marble`, `ld`, `lf`; absent = no launch.
- UI: `LaunchPanel.tsx` (kind toggle, distance slider, speed slider for marbles, Launch button, readouts, `LaunchView` SVG). Messages in en.json. Why? drawer: one short section on light bending (1.75″ at the Sun, weak field).

## Tests
- Vitest: Sun at b = R☉ → 1.75″ (≈ 8.49e-6 rad) and the drawn hyperbola's asymptotes differ by exactly drawnDeflection; capture below b_crit; f = 1 circular (constant radius); f = √2 parabolic boundary; period for a circular orbit; hits when periapsis < R; URL round trip.
- Playwright `fabric-launch.spec.ts`: `light` (Sun, b at the surface → "1.75 arcseconds"), `orbit` (marble orbit outcome; reduced motion → full path immediately, `data-complete`), a11y light/dark.
