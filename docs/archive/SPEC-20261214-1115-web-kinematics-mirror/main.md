# SPEC-20261214-1115: web kinematics mirror

**Status:** done
**Size:** M
**Owner:** @aliothbl
**Created:** 2026-12-14 11:15
**Activated:** 2026-12-14 12:02
**Completed:** 2026-12-14 13:12
**Paused at:** —
**Final commit:** `1029119`
**Keywords:** web/physics, kinematics, mirror, test-vectors
**Features:** web/physics
**Branch:** feat/web-kinematics-mirror
**Program:** didactic-lab
**Workspace:** —
**Origin:** User 2026-12-14 11:13 pasted "Fase 3 — Laboratório didático" (recorded as docs/didactic-lab-spec.md); 11:14 chose deliveries 3A 1-2 · 3B 3-5 · 3C 6-7, Spanish alongside with owner review, clean science-book style, owner reviews for now
**Summary:** TypeScript mirror `web/src/physics/kinematics.ts` of library v0.4, checked against the same test vectors.

## Goal

The site computes lab numbers in the browser with exactly the library's results.

## Scope

**IN:**
- `kinematics.ts` with the same functions and names (camelCase) as the Python module
- Vitest over the shared kinematics vectors + the spec's reference cases
- Exported from `web/src/physics/index.ts`

**OUT:**
- UI

## Invariants

- ALWAYS the same vectors as Python; NEVER a tolerance looser than the existing mirrors

## Implementation

Same pattern as web-physics-mirror / web-effects-mirror / web-curvature-mirror.

### Data model

| Entity | Fields / change |
|---|---|
| `physics/kinematics.ts` | addVelocities, lightClock, lorentzEvent, simultaneityOffset, intervalClass, orderCanFlip, beaming |

## Risks

- Float divergence at low speed — mitigation: same cancellation-free forms as Python

## Success signals

- No lab module hardcodes a physics number.

## Acceptance criteria

- [x] Every kinematics vector and reference case passes in TypeScript (2026-12-14 13:09, commit `1029119`, verify: exit 0) | verify: `cd web && npx vitest run src/physics/kinematics.test.ts`
- [x] Suites, typecheck and lint stay green (2026-12-14 13:09, commit `1029119`, verify: exit 0) | verify: `cd web && npm test && npm run check && npm run lint`
