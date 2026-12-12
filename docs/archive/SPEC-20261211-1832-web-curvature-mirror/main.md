# SPEC-20261211-1832: web curvature mirror

**Status:** done
**Size:** M
**Owner:** @aliothbl
**Created:** 2026-12-11 18:32
**Activated:** 2026-12-11 19:38
**Completed:** 2026-12-11 19:41
**Paused at:** —
**Final commit:** `85f077d`
**Keywords:** curvature, typescript, mirror, test-vectors, vitest, schwarzschild
**Features:** web/physics
**Branch:** feat/web-curvature-mirror
**Program:** spacetime-fabric
**Workspace:** —
**Origin:** `docs/spacetime-fabric-spec.md` (user, 2026-12-11 18:30)
**Summary:** `web/src/physics/curvature.ts`: TypeScript mirror of the library's curvature module, checked against the shared test vectors.

## Goal

The website computes the 3D scene's heights, colors and probe values with the same formulas as the library (P-2), so the scene can never drift from the reference. Source: `docs/spacetime-fabric-spec.md` § Implementation.

## Scope

**IN:**
- `web/src/physics/curvature.ts` mirroring every public function of `relativity_playground.curvature` (same names in camelCase, same validation → `PhysicsInputError`), exported from `web/src/physics/index.ts`.
- New constants (G, Earth/Sun mass and radius) in `constants.ts`, identical to Python.
- `vectors.test.ts` covers the new `fn` kinds; physics-sync CI keeps passing.
- A vectorised helper for the grid (heights + clock rates for an N×N set of radii) with a perf unit test (128×128 under a frame budget in Node).

**OUT:**
- Any UI.

## Invariants

- ALWAYS every curvature vector case passes within the file's tolerance.
- NEVER physics outside `web/src/physics` (P-1).

## Implementation

Same structure as `special.ts`; the grid helper writes into preallocated Float32Arrays to avoid GC during slider drags.

### Data model

| Entity | Fields / change |
|---|---|
| — | no data change |

## Risks

- Float32 for vertex data loses precision near r_s — mitigation: compute in float64, store float32 only for rendering.

## Success signals

- The fabric scenario imports only `web/src/physics` for numbers.

## Acceptance criteria

- [x] All vectors (incl. curvature) match (2026-12-11 19:40, commit `dc97ee6`, verify: exit 0) | verify: `cd web && npx vitest run src/physics`
- [x] Typecheck and lint clean (2026-12-11 19:40, commit `dc97ee6`, verify: exit 0) | verify: `cd web && npm run check && npm run lint`

## Open questions (user decisions, from the source spec)

- Where does it live: its own scenario in the menu, or a tab inside the gravity scenario?
- Spinning objects (Kerr, frame dragging): ever in scope? (different, harder model)
- Ship milestone 1 alone, or wait for the Analogy view?
