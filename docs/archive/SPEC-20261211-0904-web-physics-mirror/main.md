# SPEC-20261211-0904: web physics mirror

**Status:** done
**Size:** M
**Owner:** @aliothbl
**Created:** 2026-12-11 09:04
**Activated:** 2026-12-11 13:51
**Completed:** 2026-12-11 13:59
**Paused at:** —
**Final commit:** `6302a34`
**Keywords:** typescript, physics, constants, lorentz-factor, test-vectors, vitest, ci
**Features:** web/physics
**Branch:** feat/web-physics-mirror
**Program:** relativity-playground
**Workspace:** —
**Origin:** product spec `docs/product-spec.md` § Phase 1 (2026-12-11)
**Summary:** TypeScript mirror of library v0.1 in `web/src/physics/` (constants + special relativity), with no UI code, failing CI if any result drifts from `test-vectors.json` by more than 1e-9 relative.

## Goal

Let the website compute every result locally and instantly while staying provably identical to the Python reference (P-1, P-2).

## Scope

**IN:**
- `web/src/physics/constants.ts` (same CODATA values and Julian year as the library) and `special.ts` (same functions, camelCase, gap-based API)
- Vitest suite that loads `python/test-vectors.json` (single source, read by path — no copy) and checks every case at ≤1e-9 relative
- Reference-case tests duplicated in TS for readable failures
- CI: regenerate vectors (`--check`) then run the TS suite, in one job

**OUT:**
- Gravity and visual-effect formulas (Phases 2–3), any UI

## Invariants

- NEVER import UI, framework or DOM code from `web/src/physics/`
- ALWAYS the gap form for 1 − β² (P-7)

## Implementation

Plain TypeScript with `Math`, no dependency. Function names map 1:1 to the Python API so a vector's `fn` field selects the TS function through a small table.

### Data model

| Entity | Fields / change |
|---|---|
| — | reads `test-vectors.json` (owned by lib) |

## Risks

- `Math.sqrt`/float differences across engines — mitigation: 1e-9 tolerance and tests in Node and in the Playwright browser run.

## Success signals

- A wrong formula in either language fails CI before review.

## Acceptance criteria

- [x] All test vectors pass within 1e-9 relative (2026-12-11 13:58, commit `2415623`, verify: exit 0) | verify: `cd web && npx vitest run src/physics`
- [x] Vectors are current and the TS suite passes against them (2026-12-11 13:58, commit `2415623`, verify: exit 0) | verify: `cd python && uv run python -m relativity_playground.vectors --check && cd ../web && npx vitest run src/physics`
- [x] The physics module imports nothing from UI or framework packages (2026-12-11 13:58, commit `2415623`, verify: exit 0) | verify: `! grep -rnE "from ['\"](react|astro|@radix-ui|motion)" web/src/physics`
