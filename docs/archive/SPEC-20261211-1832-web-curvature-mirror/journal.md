# Journal — SPEC-20261211-1832

## SNAPSHOT (overwrite — MUST fit in the first 60 lines of the file)

**Last updated:** 2026-12-11 19:40
**Where I am:** curvature.ts + constants mirrored; all 514 vectors pass; grid helper with perf test; check/lint clean
**Next step:** verify → close → PR → merge after CI
**Last decision:** escapeSpeed/lightBending take `{ mass }` (object args like the Body functions)
**Current blocker:** none
**On resume, read:** this SPEC's main.md, docs/features/web/physics.md

### Phases
| # | Description | Status | Updated |
|---|---|---|---|
| 1 | constants.ts gravity values, curvature.ts, index export | done | 2026-12-11 19:46 |
| 2 | vectors.test.ts runners (PENDING_MIRROR removed), curvature.test.ts | done | 2026-12-11 19:49 |
| 3 | features, verify, close | in progress | 2026-12-11 19:51 |

### Confirmed facts / Likely inferences / Open questions
- fact: vitest src/physics 544 pass (514 vectors at 1e-9); full web 642; astro check 0 errors; eslint clean.
- inference: the fabric scene can build its mesh from curvatureGrid alone (no other physics source).
- question: source spec product questions (placement, Kerr, milestone order) belong to fabric-real-shape.

### Key user answers
- "Segue com o web-curvature-mirror" (2026-12-11 19:38).

### Failed attempts
- none

### Files touched
web/src/physics/{constants,curvature,index}.ts, web/src/physics/{curvature,vectors}.test.ts, docs/features/web/physics.md

### Where I stopped
Before verify/close.

### Sessions (max 5 lines + 1 aggregate)
- 2026-12-11 19:38–19:51 — implemented and tested.

## LOG (append-only — NEVER edit old entries)
<!-- types: activation discovery decision attempt blocker unblock refactor note completion | new entry: specctl log -->

## 2026-12-11 19:38 — [activation] SPEC activated (branch feat/web-curvature-mirror, base main)

## 2026-12-11 19:40 — [decision] TS curvature API shape and grid helper

Mirror keeps Python's operation order (same kernels for scalar API and grid). Python keyword args become object params: flammHeight(r, { mass, radius }) with radius null/omitted = black hole; escapeSpeed(r, { mass }), lightBending(b, { mass }). curvatureGrid(radii, body, { height, rate }) validates the body once, computes in float64, stores Float32 (NaN inside a horizon so the mesh can hide it); unit tests assert it equals Math.fround of the scalar functions; 128×128 best-of-10 < 16 ms. PENDING_MIRROR removed from vectors.test.ts.
⎿ commit dc97ee6+dirty · 6 files changed, 46 insertions(+), 92 deletions(-)

## 2026-12-11 19:40 — [note] verify: 2/2 criteria passed (commit `dc97ee6`)

- PASS: All vectors (incl. curvature) match | verify: `cd web && np…
- PASS: Typecheck and lint clean | verify: `cd web && npm run check…

## 2026-12-11 19:40 — [completion] Both criteria verified

All 514 vectors (incl. curvature) pass in TS; astro check and lint clean; grid helper + perf test; feature web/physics updated.
⎿ commit dc97ee6+dirty · 6 files changed, 46 insertions(+), 92 deletions(-)
