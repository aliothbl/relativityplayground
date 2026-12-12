# SPEC-20261212-1819: web gravity mirror

**Status:** done
**Size:** M
**Owner:** @aliothbl
**Created:** 2026-12-12 18:19
**Activated:** 2026-12-12 18:49
**Completed:** 2026-12-12 18:55
**Paused at:** —
**Final commit:** `aade548`
**Keywords:** gravity, typescript, mirror, test-vectors, orbit, gps, drift
**Features:** web/physics
**Branch:** feat/web-gravity-mirror
**Program:** relativity-playground
**Workspace:** —
**Origin:** product spec `docs/product-spec.md` § Phase 2: Gravity Clocks. User, 2026-12-12 18:19: "pode criar as SPECs da Fase 2"
**Summary:** TypeScript mirror of the library's gravity module in `web/src/physics`, matched to the shared test vectors to 1e-9.

## Goal

The website computes Phase 2 numbers in the browser, so the gravity formulas need a TypeScript twin that provably agrees with the library (P-2), like the special and curvature mirrors.

## Scope

**IN:**
- `web/src/physics/gravity.ts`: `orbitClockRate`, `circularOrbitSpeed`, `weakFieldTerms`, `driftPerDay`, `gpsDrift`, with the same names (camelCase), inputs, errors (RangeError) and cancellation-free drift as the library.
- They are exported from `src/physics/index.ts`, with no UI code.
- `vectors.test.ts` covers every new vector case.

**OUT:**
- Any UI (gravity-clocks-scenario)

## Invariants

- ALWAYS within 1e-9 of the library's vectors
- NEVER UI or DOM code in `src/physics`

## Implementation

A line-by-line port of `gravity.py`, reusing `curvature.ts` (clockRate, schwarzschildRadius) and `constants.ts`. `Math.log1p`/`Math.expm1` keep the drift exact.

### Data model

| Entity | Fields / change |
|---|---|
| — | no data change (reads `python/test-vectors.json`) |

## Risks

- Float differences between Python and JS in log1p/expm1 — mitigation: the vectors' 1e-9 relative tolerance, which special and curvature already meet.

## Success signals

- The Gravity Clocks scenario imports every number from `src/physics` and CI catches any drift from the library.

## Acceptance criteria

- [x] The TS gravity functions match every gravity vector to 1e-9 (2026-12-12 18:52, commit `a70dc3c`, verify: exit 0) | verify: `cd web && npx vitest run src/physics`
- [x] Typecheck and lint are clean (2026-12-12 18:53, commit `a70dc3c`, verify: exit 0) | verify: `cd web && npm run check && npm run lint`
