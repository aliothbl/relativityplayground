# SPEC-20261212-2101: web effects mirror

**Status:** done
**Size:** M
**Owner:** @aliothbl
**Created:** 2026-12-12 21:01
**Activated:** 2026-12-12 21:56
**Completed:** 2026-12-12 22:01
**Paused at:** —
**Final commit:** `5455544`
**Keywords:** length-contraction, doppler, aberration, typescript, mirror, test-vectors
**Features:** web/physics
**Branch:** feat/web-effects-mirror
**Program:** relativity-playground
**Workspace:** —
**Origin:** product spec `docs/product-spec.md` § Phase 3: Seeing Relativity. User, 2026-12-12 20:59: "Fase 3"
**Summary:** TypeScript mirror of the v0.3 effects formulas in `src/physics`, checked against the library's test vectors to 1e-9.

## Goal

P-2: the website never computes physics on its own. The three Phase 3 visuals need `contracted_length`, `doppler_factor`, `observed_wavelength` and `aberration_angle` in `src/physics`, identical to the library to one part in a billion.

## Scope

**IN:**
- `web/src/physics/special.ts`: `contractedLength`, `dopplerFactor`, `observedWavelength`, `aberrationAngle`, op-for-op mirrors of the Python functions (same gap arithmetic, same half-angle form).
- Vector runners in `vectors.test.ts` for the four new case kinds; the `PENDING_MIRROR` list ends empty.
- Unit tests in `special.test.ts` for input validation (angle outside [0, π], gap outside (0, 1]).

**OUT:**
- Any UI (the visual SPECs own it)
- Color mapping (wavelength → RGB belongs to effects-doppler)

## Invariants

- ALWAYS every number from `src/physics` matches the library's vectors to 1e-9 relative
- NEVER UI code or DOM types inside `src/physics`

## Implementation

Same pattern as web-gravity-mirror: copy the vectors file through the existing sync script, add the runners, then the functions. Input validation throws `RangeError` with the same messages as the Python ValueErrors.

### Data model

| Entity | Fields / change |
|---|---|
| `src/physics/special.ts` | four new exports |

## Risks

- `Math.tan` near θ = π overflows the half-angle form — mitigation: handle θ = π explicitly (θ' = π) exactly as the Python does, covered by a vector.

## Success signals

- The visual SPECs import only from `src/physics` and need no physics changes.

## Acceptance criteria

- [x] All test vectors, including the four effects kinds, pass in Vitest and `PENDING_MIRROR` is empty (2026-12-12 21:56, commit `27c303f`, verify: exit 0) | verify: `cd web && npx vitest run src/physics/vectors`
- [x] Validation and edge cases (θ = 0, π/2, π; gap 1e-6) pass (2026-12-12 21:56, commit `27c303f`, verify: exit 0) | verify: `cd web && npx vitest run src/physics/special`
- [x] Typecheck and lint are clean (2026-12-12 21:57, commit `27c303f`, verify: exit 0) | verify: `cd web && npm run check && npm run lint`
