# Review: Task 03 - Lazy 3D scene

**Reviewer:** AI Code Reviewer
**Date:** 2026-12-11
**Task file:** 03_task.md
**Review cycle:** 2/3
**Status:** APPROVED WITH OBSERVATIONS

## Summary

Task 3.0 adds the lazy three.js / @react-three/fiber / drei scene. It consists of `FabricScene.tsx`, the error boundary `SceneBoundary.tsx` (3D → SVG fallback), the renderer choice in `SpacetimeFabric.tsx` (WebGL and no reduced motion → 3D, decided after hydration) and `tests/fabric-3d.spec.ts`. The work was first committed in 61d9935.

Cycle 1 was CHANGES REQUESTED, with 1 Critical, 1 High, 4 Medium and 9 Low findings. Commit 60aad1a addresses them, as described in the journal entry "[decision] Task 3.0 review cycle 1 fixes" (2026-12-11 20:25). This cycle checks each fix and looks for regressions the fixes may have introduced.

**Result:** C1, H1, M2, M3 and M4 are resolved, and so are L1–L5, L7 and L8. The C1 fix was confirmed independently:
- The three e2e memory tests pass.
- A separate measurement went through 20 object switches. These included star↔black-hole `Ring` swaps and exaggeration steps during the bend-in animation. The number of live GL buffers was 18 before and 18 after.

M1 (adaptive DPR) is fixed in its main point: the DPR now really changes with the quality level. However, the fix brings in a new Medium regression (N1). drei counts every incline or decline event toward `flipflops`, including the inclines that change nothing because the level is already 0. So on a healthy 60 Hz or 120 Hz device, the monitor turns itself off for good after about 13 s. The comment in the code says it "moves down on slow frames and back up on fast ones, at most a few times, then settles", but that is not what happens. The journal's reasons for leaving L6 and L9 are technically sound, and both remain open as Low. N1 weakens part of the L9 argument; see below.

There are no Critical or High findings.

Commands run (in `web/`):
- `npm run check`: 0 errors, 0 warnings (16 hints).
- `npm run lint`: clean.
- `npm test`: 665 passed (15 files).
- `npx playwright test`: **58/58 passed**. This run built the site and served it on port 4329, which was free. The WebGL tests ran instead of skipping, because headless Chromium has WebGL here.
- Extra checks, using scripts in the session scratchpad and a private copy of `dist/` on port 4391. Nothing in the repo was changed:
  1. GL `createBuffer`/`deleteBuffer` counts across object switches and during the bend-in.
  2. CPU-throttling runs to observe `data-resolution`/`data-dpr`. These were inconclusive because SwiftShader varies between 26 and 60 fps while idle.
  3. A simulation of the drei 10.7.9 `PerformanceMonitor` sampling code on an ideal 60 Hz clock, which reproduces N1.

## Status of cycle-1 findings

| ID | Finding (cycle 1) | Status | Evidence |
|----|-------------------|--------|----------|
| C1 | GPU buffer leak on every update | ✅ Resolved | `writeAttribute` (`FabricScene.tsx:83-90`) reuses the attribute when the typed array is the same one (`buildMesh` reuses its arrays; the color buffer is cached in `cache.current.colors`). Geometries are disposed when replaced or unmounted (`:125-126`). The `Ring` geometry rebuilt when `args` change is freed by R3F 9.8.2's `swapReconstructedInstances → disposeOnIdle`. e2e: probe, exaggeration and compress each move 30 steps with fewer than 8 new live buffers allowed (journal mutation check: 75/109 with the leak put back). Own measurement: 20 object switches, 18 → 18 live buffers. |
| H1 | Probe moves rebuild the mesh | ✅ Resolved | `body` is memoized on `[object, radiusKm]` (`SpacetimeFabric.tsx:71-72`), so `extent` and `range` stay stable. The color effect is split from the position effect (`FabricScene.tsx:155-162`, no `exaggeration` dependency). A probe move now re-renders only `Probe`/`OnWell`. |
| M1 | `AdaptiveDpr` inert | ✅ Resolved, ⚠️ see N1 | `QUALITY` steps through segments and a DPR scale. `dpr` is a number driven by `level`. `onIncline` was added and `data-dpr` is exposed. |
| M2 | No marker for the object in 3D | ✅ Resolved | `Ring key="surface"` at `R/extent`, depth `wellY(R)` (`:326`). It uses the same `depthAt`, so P-1 holds. |
| M3 | 3D tests assert props | ✅ Resolved | (a) Positive control `urls.some(THREE_CHUNK)` (spec `:98`). (b) `data-ready` is set from the first `useFrame` once the geometry has position and color attributes (`:170-173`). (c) `data-horizon` is set from the horizon `Ring` mount/unmount (`:241-244`, `onMount={setHorizon}`). (d) The test was renamed. |
| M4 | No bundle budget | ✅ Resolved | e2e test `:79-88`: exactly one `FabricScene*` chunk, `isWebGLRenderer` appears only in that chunk (an AC-6 guard that does not depend on chunk names), and gzip ≤ 260 kB. It runs in CI through `web.yml` → `npm run e2e`, which builds first. |
| L1 | Wire draws triangle diagonals | ✅ | `gridLines` + `<lineSegments>`. Checked: the index count and the edge topology (rows and columns, no diagonals) are correct. |
| L2 | Markers and normals ignore the bend | ✅ | `OnWell` scales y by `eased(bend)`. Normals are recomputed in the bend frames. |
| L3 | Monitor never steps back up | ✅ (but see N1) | `onIncline` was added. |
| L4 | Probe WebGL context left alive | ✅ | `WEBGL_lose_context.loseContext()`. |
| L5 | Layout shift from SVG to 3D | ✅ | The Suspense fallback keeps the scene's aspect box. |
| L6 | `touch-none` on half the screen | Open (Low): justification accepted | Orbit needs the gesture, and the page scrolls outside the scene. |
| L7 | `data-renderer` stays "3d" on fallback | ✅ | `componentDidCatch → onError → setRenderer("svg")`. |
| L8 | Per-vertex allocations | ✅ | `rampRgbInto` plus `out.fill`, with a unit test that checks it against `rampRgb`. |
| L9 | Continuous frameloop | Open (Low): see below | The justification is valid while the monitor is sampling. Because of N1, that sampling stops after about 13 s on healthy devices. |

## Files Reviewed

| File | Status | Findings |
|------|--------|----------|
| web/src/components/fabric/FabricScene.tsx | ⚠️ Issues | 1 Medium (N1), 2 Low |
| web/src/components/fabric/SpacetimeFabric.tsx | ✅ OK | none |
| web/src/components/fabric/SceneBoundary.tsx | ✅ OK | none |
| web/src/scenarios/fabric/color.ts (+ fabric.test.ts) | ✅ OK | none |
| web/tests/fabric-3d.spec.ts | ✅ OK | 1 Low |

## Findings

### 🔴 Critical

No critical findings.

### 🟠 High

No high findings.

### 🟡 Medium

**N1: Adaptive quality turns itself off after about 13 s on healthy devices (regression from the M1/L3 fix).**
`web/src/components/fabric/FabricScene.tsx:297-301`. In drei 10.7.9's `PerformanceMonitor` (`node_modules/@react-three/drei/core/PerformanceMonitor.js`), `api.flipped++` runs on **every** incline or decline event, not only when the direction reverses. Once `flipped > flipflops`, it sets `api.fallback = true` and never samples again. On a 60 Hz display, each 250 ms window reports `fps = 64`: 16 frames in 250 ms, which is at or above the upper bound of 60. So every 10 windows (about 2.7 s) drei fires `onIncline`, even when the scene is already at level 0, where `Math.max(0, l - 1)` changes nothing. I fed drei's exact sampling code an ideal 60 Hz clock and got:
```
t=2.6s incline level 0->0 flipped=1 … t=13.3s incline level 0->0 flipped=5
fallback reached at t=13.4 s, level=0
```
A 120 Hz phone behaves the same way (bounds `[60, 100]`, fps about 128). As a result, a phone that is fine in the first 13 s and later slows down never lowers its quality. Thermal throttling after a minute of use is the typical mid-range case for AC-7. The levels that are no-ops on DPR-1 screens have the same effect: 0→1 and 2→3 change neither the segments nor `dpr`, because of `Math.max(1, …)`, yet each one still uses up a flip. This contradicts the doc comment at `:19-23` ("at most a few times (flipflops), then settles"). It is not a correctness bug, and the e2e tests cannot see it, so it is classed Medium and not High.
Suggested fix: leave drei's `flipflops` at its default (`Infinity`) and count real reversals yourself, ignoring events that do not change the level:
```tsx
const flips = useRef({ dir: 0, count: 0 });
const step = (dir: 1 | -1) =>
  setLevel((l) => {
    const next = Math.min(QUALITY.length - 1, Math.max(0, l + dir));
    if (next === l || flips.current.count >= 4) return l;     // no-op events and a settled monitor cost nothing
    if (flips.current.dir !== 0 && flips.current.dir !== dir) flips.current.count++;
    flips.current.dir = dir;
    return next;
  });
<PerformanceMonitor onDecline={() => step(1)} onIncline={() => step(-1)} />
```
Optionally, drop the `QUALITY` rows that are no-ops at DPR 1 when `deviceDpr === 1`. If the team prefers to keep the current behaviour (sample only during the first ~13 s), then correct the comment and record it as a decision.

### 🟢 Low

- **N2: `QUALITY[level] ?? QUALITY[4]`.** `FabricScene.tsx:281`. The hardcoded index breaks silently if `QUALITY` changes length. Use `QUALITY[QUALITY.length - 1]`, or clamp `level` and drop the fallback.
- **N3: A marker can be off for one frame on an object change.** `FabricScene.tsx:164-167` and `:217`. The bend reset runs in a passive effect after the commit. If R3F draws a frame between the commit and that effect, `OnWell` renders with the new final `y` (`bend` is still 1) over the old mesh for one frame. Then the next `useFrame` flattens everything. This is cosmetic and lasts about 16 ms. If it is ever noticed, reset the bend in render when `body.mass` changes (a ref that compares the previous mass), or in a `useLayoutEffect`.
- **N4: The bundle-budget test reads the local `dist/` even with `BASE_URL`.** `web/tests/fabric-3d.spec.ts:79-80`. When the suite runs against a deployed site, `dist/_astro` may be stale or missing, so the test checks the wrong build or fails with ENOENT. Add `test.skip(!!process.env["BASE_URL"], "build-level check")`.
- **L6 (still open):** `touch-none` over the scene. The trade-off is accepted as justified in the journal. It is listed here only so the gap stays visible.
- **L9 (still open):** `frameloop="always"`. The journal says the monitor needs continuous frames. That is true while it samples, but with N1 as it is now, sampling ends after about 13 s on healthy devices. After that, idle frames serve only the bend-in and OrbitControls damping, and drei's `OrbitControls` already calls `invalidate()`. Revisit this together with N1, for example `frameloop="demand"` once the monitor has settled. Not blocking.

## ✅ Positive Highlights

- **The C1 fix is the minimal correct one, and it holds up under every update path I tried:** slider steps, quality-level geometry swaps (the old geometry is disposed, the new one is filled), `Ring` reconstruction on `args` changes (R3F disposes on idle), and star↔black-hole `Ring` key swaps. The header comment records why, so the trap is documented for the next person.
- **Test quality improved a lot.** The buffer-count regression tests run on three interaction paths and were mutation-checked (the leak reinstated gives 75/109 against a limit of 26). The positive control on `THREE_CHUNK` and the `isWebGLRenderer` single-chunk guard make AC-6 robust to chunk renaming. `data-ready` and `data-horizon` now reflect the scene graph, not props.
- **Bend-in interplay is correct.** The position effect pre-scales by the current `eased(bend)` when an exaggeration change arrives during a bend, so there is no jump. `target` keeps the unscaled shape in a reused buffer, and a quality swap during a bend reallocates `target` at the new length. The markers, the rings and the normals all follow the same `eased` value.
- **H1 is fixed at the right layer.** Memoizing on `[object, radiusKm]` (exactly what `bodyOf` reads) stabilizes `body`, `extent` and `range`, so probe moves no longer reach the `Well` effects. Colors are computed only when the body, the resolution or the range change.
- **StrictMode-safe pattern:** the geometry is created in `useMemo` and disposed in an effect cleanup. A simulated StrictMode unmount/remount would dispose a geometry that three then re-uploads cleanly (`WebGLGeometries` re-registers it). The project does not use StrictMode (I grepped `src/` and the Astro config), so this is only robustness.
- `SceneBoundary.componentDidCatch → onError` keeps `data-renderer` truthful. The `loseContext()` on the probe context is the right touch for browsers that cap live contexts.

## Standards Compliance

Standards source: CLAUDE.md, docs/CONSTITUTION.md (P-1, P-3, P-6), the techspec (§ Component Overview / Key Decisions / Known Risks), the ESLint config (`i18next/no-literal-string`) and the conventions of the established Space Trip modules.

| Standard | Status |
|----------|--------|
| Project code conventions (pure modules, thin components) | ✅ |
| Lint / format (`npm run lint`) | ✅ |
| Typecheck (`npm run check`, 0 errors) | ✅ |
| P-1 numbers only from `web/src/physics` (via `view.ts`) | ✅ |
| P-3 i18n | ✅ |
| P-6 / AC-6 heavy code lazy, only on this page | ✅ (now guarded at build level) |
| React/three resource lifecycle | ✅ (C1 fixed, measured) |
| Performance on drags / adaptive quality | ⚠️ N1 (the monitor shuts off after ~13 s) |
| Accessibility | ✅ (axe passes; L6 is an accepted trade-off) |
| Tests | ✅ 665 unit tests, 58/58 e2e, buffer regressions covered |

## Recommendations

1. N1: count only real level reversals (or accept and document the ~13 s sampling window) before the AC-7 manual check on a mid-range phone. Otherwise that check only measures the first 13 s.
2. N4: skip the build-level budget test when `BASE_URL` is set.
3. N2 and N3: trivial polish, which can go into task 4.0.
4. L9: revisit `frameloop="demand"` once N1 is settled.

## Verdict

**APPROVED WITH OBSERVATIONS.** All blocking findings from cycle 1 are resolved and verified: C1 by the e2e tests and an independent buffer measurement, and H1 by the memo on primitives plus the color/position split. The Medium findings M2, M3 and M4 and seven of the nine Lows are also done. One new Medium remains (N1, introduced by the M1/L3 fix): drei counts no-op inclines as flips, so adaptive quality stops after about 13 s on healthy devices. It does not block this task, but fix it, or document it as a decision, before the AC-7 evidence is recorded. AC-6 evidence can be ticked: the guards are now in place.
