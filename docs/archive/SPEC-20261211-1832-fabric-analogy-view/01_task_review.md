# Review: Task 01 - Analogy core

**Reviewer:** AI Code Reviewer
**Date:** 2026-12-11
**Task file:** 01_task.md
**Review cycle:** 1/3
**Status:** APPROVED WITH OBSERVATIONS

## Summary

Commit `84ee3da` adds the pure analogy module (`web/src/scenarios/fabric/analogy.ts`), extends `FabricState` with `view` and `analogy` and the v=1 URL codec with the additive `view` / `a` params (`state.ts`), and adds unit tests (`fabric.test.ts`). The math follows the techspec: Σ wᵢ/√(rᵢ²+ε²) with ε = 0.25, y = −scale·(potential − base), K = 0.07, and a scale-down only when a stack would go deeper than 1. The switch between the two scales is continuous: at (hi−lo)·K = 1 both give the same value. Object ops, limits, defaults and URL fallbacks match the techspec. Old v=1 links decode unchanged: `view` defaults to `real` and `a` to the default objects. The default state still encodes to the same short URL (`keeps preset URLs short` still passes), and the existing `falls back per field` test, which uses `toEqual(DEFAULT_STATE)`, covers the new fields. Typecheck, lint and all 672 unit tests pass.

I found no Critical or High issues. There is one Medium finding: the "depth ≤ 1" contract can be broken by up to about 0.25% for stacked objects at some mesh resolutions. The Low findings are small robustness and test-coverage gaps.

## Files Reviewed

| File | Status | Findings |
|------|--------|----------|
| web/src/scenarios/fabric/analogy.ts | ⚠️ Issues | 1 Medium, 3 Low |
| web/src/scenarios/fabric/state.ts | ✅ OK | 0 |
| web/src/scenarios/fabric/fabric.test.ts | ⚠️ Issues | 1 Low |

## Findings

### 🔴 Critical

No critical findings.

### 🟠 High

No high findings.

### 🟡 Medium

**M1 — Depth can exceed 1 for stacked objects (analogy.ts:62-80).**
`analogyFrame` finds `hi` from a 65×65 sample grid plus the object centres. When objects sit close together, the true maximum of the summed potential lies *between* them and is not sampled. `depthAt` is not capped, so `buildSheet` can return depths above 1 whenever its grid is not a subset of the 65-grid. Measured with three weight-3 objects about 0.26 apart:
- `buildSheet(objs, 63)` gave a maximum depth of **1.0025**.
- A 401×401 probe of `depthAt` gave 1.0007.

The unit test only uses `segments = 32`, which is a subset of the 65-grid, so it does not catch this. The excess is small, but the docstrings promise "0 … 1" and task 2.0's shading and 3D placement may rely on it. A colour ramp lookup with `t > 1`, for example, might go out of range.
Fix (one line): clamp in `depthAt`:
```ts
export const depthAt = (x: number, y: number, objects: readonly AnalogyObject[], frame: Frame): number =>
  Math.min(1, Math.max(0, (potential(x, y, objects) - frame.base) * frame.scale));
```
Add a test with a segment count that is not a subset of the frame grid (e.g. 63 or 100) and stacked/near objects. You could also sample the pairwise midpoints in `analogyFrame`, but the clamp alone is enough.

### 🟢 Low

**L1 — `-0` does not round-trip bit-exactly (analogy.ts:41, 123-125).**
`moveObject(objs, i, -0.001, …)` stores `x = -0` because `Math.round(-0.1) === -0`. `encodeAnalogy` writes `"0"` and decoding gives `+0`, so `roundTrip(s)` with `toEqual` (which uses `Object.is` for primitives) would fail for a state reached by dragging to just left of the centre. This has no visual effect, but it breaks the "URL-exact" claim in the `AnalogyObject` doc. Fix: `const round2 = (v: number): number => Math.round(v * 100) / 100 + 0;` (normalizes `-0` to `0`). Add a case to the round-trip test.

**L2 — `moveObject` accepts NaN (analogy.ts:42, 123).**
`clamp(NaN)` returns NaN (`Math.max(-0.9, NaN)` is NaN), so a bad pointer computation in task 2.0 would store `x: NaN`. NaN poisons `potential`, and with it every depth in the frame. `encodeAnalogy` would then write `NaN`, which the decoder rejects, and the whole `a` param would fall back to the defaults. A cheap guard: keep the old coordinate when `!Number.isFinite(x)` (same for `y`).

**L3 — Shading "depth" is absolute, not stretched to 0–1 (analogy.ts:84-87).**
The techspec says "normalized depth 0–1 for shading". The implementation returns absolute depth, bounded by 1. A single weight-1 object peaks at about 0.23, weight 2 at about 0.46, weight 3 at about 0.69. This is defensible, since it keeps the weights visually comparable, but the SVG top-down map in task 2.0 has *only* shading as a depth cue, so a lone light object will look faint. This is an observation for task 2.0: either map the ramp so 0.23 is still clearly visible, or record the choice in the journal as a decision. The function name also differs from the techspec (`buildSheet` instead of `depthGrid`). That is fine, but the techspec could be aligned when task 3.0 updates the docs.

**L4 — Test gaps (fabric.test.ts:345-420).**
- Symmetry: the "rotation" check compares only (0.3, 0) with (0, 0.3), which is also a reflection. A true rotation at a non-axis angle, e.g. `(0.3·cos 1, 0.3·sin 1)`, would test radial symmetry properly.
- Overlap: the test checks that the depth between the wells is deeper than `b` alone but not deeper than `a` alone, while the techspec defines overlap as "deeper than either alone". Add the `a` case.
- Decode: there is no test that `decodeAnalogy` rounds to 2 decimals (e.g. `"1,0.123,0"` gives `0.12`).
- Ops: no test for out-of-range indices in `removeObject`/`moveObject`/`setWeight` (current behaviour is a no-op copy, which is fine, but it is not pinned).
- Legacy URLs: there is no explicit test that a full pre-analogy link (e.g. a custom-object URL without `view`/`a`) decodes to `view: "real"` and `analogy: DEFAULT_ANALOGY`. The existing fallback test covers this implicitly. A named test would document the backward-compatibility promise.

## ✅ Positive Highlights

- The module is pure and has no UI code. It lives in `web/src/scenarios/fabric/` rather than `web/src/physics`, so it stays out of the P-1/P-2 parity contract, as main.md § Implementation intends.
- `analogyFrame` includes the object centres as extra samples, so the bottom of each well is always inside the frame. The scale switch has no visible jump.
- Defaults are frozen deeply (`DEFAULT_ANALOGY` and its items). `DEFAULT_STATE` shares the frozen array safely because all ops return new arrays, and `moveObject` keeps identity for untouched items (tested).
- URL design: `a` is omitted when equal to the default and `view` is omitted for `real`, so existing URLs are byte-identical and v=1 stays valid. Invalid input is rejected as a whole and falls back to the defaults. Non-finite values, too many objects, empty fields, bad weights and out-of-range coordinates are all covered by tests.
- `addObject`: every pair of the 6 spots is more than 0.6 apart, so two existing objects (radius 0.3 each) can block at most 2 spots. The `[0, 0]` fallback is therefore unreachable in practice.
- `buildSheet` reuses its buffers when the size matches and allocates new ones when it does not. Both cases are tested, and the layout matches `buildMesh`.

## Standards Compliance

Standards source: CLAUDE.md, docs/CONSTITUTION.md (P-1/P-2), web/eslint.config (typescript-eslint recommended), established style of `web/src/scenarios/fabric/*`.

| Standard | Status |
|----------|--------|
| Project code conventions | ✅ |
| Lint / format (`npm run lint`) | ✅ |
| Typecheck (`npm run check`: 0 errors, 0 warnings) | ✅ |
| Project language/runtime (TS strict, no `any`) | ✅ |
| Constitution P-1/P-2 (presentation outside the physics module) | ✅ |
| URL backward compatibility (v=1 additive) | ✅ |
| Tests (`npx vitest run`: 672/672 pass) | ⚠️ (gaps in L4; M1 not covered) |

Playwright was not run: it is out of scope for this pure-logic task, and the caller's instruction was to avoid port 4329.

## Recommendations

1. Clamp `depthAt` to ≤ 1 and add a test with a non-subset segment count (M1).
2. Normalize `-0` in `round2` and guard NaN in `moveObject` (L1, L2). Both take about 2 lines.
3. Fill the test gaps: a real rotation, overlap against both objects, decode rounding, and a named legacy-URL test (L4).
4. Task 2.0: make sure the SVG shading ramp keeps a lone weight-1 well clearly visible (L3).

## Verdict

**APPROVED WITH OBSERVATIONS.** The task meets its subtasks 1.1–1.3. The math matches techspec and main.md, old v=1 links stay compatible, the round trip is exact apart from the `-0` edge case, and the defaults are frozen. M1 is a small fix and is best done before task 2.0 starts consuming `depth` for shading. The Low items can be folded into the same commit.
