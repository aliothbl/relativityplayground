# SPEC-20261211-1832: fabric light orbits

**Status:** done
**Size:** M
**Owner:** @aliothbl
**Created:** 2026-12-11 18:32
**Activated:** 2026-12-11 22:32
**Completed:** 2026-12-12 13:06
**Paused at:** —
**Final commit:** `ae8d2bb`
**Keywords:** spacetime-fabric, light-bending, orbits, marble, geodesics, stretch
**Features:** web/scenarios
**Branch:** feat/fabric-light-orbits
**Program:** spacetime-fabric
**Workspace:** inline
**TechSpec:** techspec.md
**Tasks:** tasks.md
**Origin:** `docs/spacetime-fabric-spec.md` (user, 2026-12-11 18:30)
**Summary:** Milestone 3 (stretch) of Spacetime Fabric: launch a light ray or a marble past the object and watch it bend or orbit, with the bending angle shown.

## Goal

Show what curvature does to motion: light bends by 2 r_s / b and marbles orbit, on the same picture. Source: `docs/spacetime-fabric-spec.md` § User experience (Light and orbits), Milestone 3.

## Scope

**IN:**
- Light-ray launcher: path drawn past the object, deflection angle shown (2 r_s / b, from `web/src/physics`).
- Marble launcher: orbit or fly-by.
- Reduced-motion path: final path drawn without animation.

**OUT:**
- Ray-traced black hole images; strong-field photon orbits beyond the weak-field angle unless the techspec decides otherwise.

## Invariants

- ALWAYS the shown bending angle equals the library value for the same b.

## Implementation

Decide in the techspec: weak-field angle for the display vs integrating Schwarzschild geodesics for the drawn path (the library would then gain a geodesic integrator + vectors).

### Data model

| Entity | Fields / change |
|---|---|
| FabricState | + optional launch (kind, impact parameter) |

## Risks

- Drawn paths that disagree with the stated angle — mitigation: path and angle from one source, tested.

## Success signals

- "Light grazing the Sun bends 1.75 arcseconds" is reproducible on screen.

## Acceptance criteria

- [x] A light ray past the Sun at b = 1 R☉ shows ≈ 1.75″ (2026-12-12 13:06, commit `ae8d2bb`, verify: exit 0) | verify: `cd web && npx playwright test fabric --grep light`
- [x] A marble can orbit and the reduced-motion path shows the final trajectory (2026-12-12 13:06, commit `ae8d2bb`, verify: exit 0) | verify: `cd web && npx playwright test fabric --grep orbit`

## Open questions (user decisions, from the source spec)

- Where does it live: its own scenario in the menu, or a tab inside the gravity scenario?
- Spinning objects (Kerr, frame dragging): ever in scope? (different, harder model)
- Ship milestone 1 alone, or wait for the Analogy view?
