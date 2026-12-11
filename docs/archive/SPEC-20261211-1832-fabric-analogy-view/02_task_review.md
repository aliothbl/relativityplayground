# Review: Task 02 - Analogy UI

**Reviewer:** AI Code Reviewer
**Date:** 2026-12-11
**Task file:** 02_task.md
**Review cycle:** 1/3
**Status:** APPROVED WITH OBSERVATIONS

## Summary

Commit `e2d7050` adds the following:
- The Real shape / Analogy toggle (`ViewToggle`, a Radix ToggleGroup).
- The object list (`AnalogyControls`): weight, arrow-key move, remove, and add up to 3 objects.
- The SVG top-down map (`AnalogyMap`): shaded cells and draggable balls with pointer capture on the `<svg>`.
- The 3D analogy mode in `FabricScene`: `AnalogySheet` plus draggable `Balls` and DOM number labels.
- The view wiring and the persistent badge in `SpacetimeFabric`.
- 22 messages and 7 e2e tests.

The same commit also contains the task 1.0 review fixes in `analogy.ts` and `fabric.test.ts`.

The implementation is solid:
- **GPU buffers.** `AnalogySheet` follows the same buffer discipline as `Well`, and I measured it.
- **3D drag.** The drag works and does not rotate the camera.
- **Mode switching.** Real ↔ analogy switching in a mounted 3D scene does not leak.
- **Invariant.** The badge sits outside both renderers, so it is present in SVG, in 3D and during the Suspense fallback.
- **Checks.** Typecheck, lint and all unit tests pass, and all e2e suites pass.

There is one High finding. At 360 px the absolutely positioned badge covers the top band of the SVG map. A ball placed there is hidden and cannot be touched. The Medium findings are about how often the URL is written during a drag, missing position feedback for screen readers, a missing GPU-memory regression test for the analogy sheet, and `pointercancel` handling in 3D.

## Verification performed

- `npm run check`: 0 errors, 0 warnings (18 hints, pre-existing). `npm run lint`: clean. `npx vitest run`: 673/673.
- I built a private copy of the site (`dist` copied to the scratchpad) and served it on port 4391. `BASE_URL=… npx playwright test tests/fabric-analogy.spec.ts tests/fabric.spec.ts tests/fabric-3d.spec.ts`: **28 passed, 1 skipped**. The skipped test is the gzip-budget test, which reads the local `dist/` and is skipped by design when `BASE_URL` is set.
- I also ran ad-hoc probes in Chromium at 360×740. They lived outside the repo; no repo file was touched.
  - **GPU buffers, keyboard and weight changes:** 30 arrow-key moves plus 6 weight changes in 3D analogy. Live WebGL buffers were 14 before and 14 after.
  - **GPU buffers, toggling:** real → analogy → real 10 times in a mounted 3D scene. Live buffers stayed at 18 every time. `Well` and `AnalogySheet` geometries are disposed on unmount, and r3f disposes the spheres.
  - **3D drag:** I dragged ball 2 in 10 steps. Ball 1's screen x stayed at 127 px, so the camera did not rotate. Its y moved 7 px because the merged well deepened the sheet under it. A 1 px nudge moved the object by 0.01 (no jump on grab). Rotating by dragging an empty area still worked afterwards.
  - **Long SVG drag:** 400 pointer moves in Chromium produced no console errors. I could not test WebKit or Firefox, because the installed browser builds do not match this Playwright version (see M1).
  - **Badge overlap:** objects at `(-0.8, -0.85)` and `(0, -0.9)`. `elementFromPoint` at both ball centres returns the badge `<p>` (see H1). Screenshot: `/tmp/claude-1001/s/191943324118/scratchpad/badge-svg.png`.

## Files Reviewed

| File | Status | Findings |
|------|--------|----------|
| web/src/components/fabric/SpacetimeFabric.tsx | ⚠️ Issues | 1 High, 1 Medium, 1 Low |
| web/src/components/fabric/FabricScene.tsx | ⚠️ Issues | 1 Medium, 2 Low |
| web/src/components/fabric/AnalogyMap.tsx | ⚠️ Issues | 1 Medium (shared), 1 Low (shared) |
| web/src/components/fabric/AnalogyControls.tsx | ⚠️ Issues | 1 Medium (shared) |
| web/src/components/fabric/ViewToggle.tsx | ✅ OK | 0 |
| web/src/i18n/en.json | ⚠️ Issues | 1 Low |
| web/tests/fabric-analogy.spec.ts | ⚠️ Issues | 1 Medium, 1 Low |
| web/src/scenarios/fabric/analogy.ts (task 1.0 fixes) | ✅ OK | 0 |
| web/src/scenarios/fabric/fabric.test.ts (task 1.0 fixes) | ✅ OK | 0 |

## Findings

### 🔴 Critical

No critical findings.

### 🟠 High

**H1 — At 360 px the badge hides the top band of the SVG map, and balls there cannot be touched (SpacetimeFabric.tsx:135-143).**

The badge is `absolute top-2 left-2 z-10`. At 360 px it measures 285×28 px over a 328 px map. It covers the plane from y = −1 to about −0.78 and from x = −0.95 to about +0.78.

Objects can be dragged or keyed up to y = −0.9 (`LIMIT`). If one is dropped there, it disappears under the badge. `elementFromPoint` at its centre returns the badge, so a touch user cannot grab it again. The only ways to recover are the arrow keys, which touch users do not have, or remove and add.

The site is mobile-first, so this breaks the main interaction (drag) in a part of the sheet. In 3D the badge sits over empty canvas above the sheet with the default camera, so 3D is fine (`badge-3d.png`).

Fix: render the badge in normal flow as a caption directly above the scene instead of overlaying it. This keeps the invariant, because the badge is still outside both renderers and always visible in analogy mode.

```tsx
<div className="relative">
  {analogy && (
    <p className="mb-2 inline-block rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-950"
       data-testid="analogy-badge">{m.fabric_analogy_badge({}, o)}</p>
  )}
  {renderer === "3d" ? … : crossSection}
</div>
```

Another option is to keep the overlay but move it below the map, or clamp the map's object area. Add an e2e check that a ball at `y = -0.9` can be hit, for example `elementFromPoint` returns the circle.

### 🟡 Medium

**M1 — The URL is rewritten on every pointer move during a drag (SpacetimeFabric.tsx:67-72, AnalogyMap.tsx:65-69, FabricScene.tsx:454-459).**

Each `pointermove` calls `onChange`, then `setState`, then `history.replaceState`. A drag at 60–120 Hz therefore writes the URL 60–120 times a second.

Browsers rate-limit these calls:
- Chromium only throttles them, and showed no errors in my probe.
- WebKit has been reported to throw `SecurityError` after about 100 `replaceState` calls in a short window. Firefox has a similar limit.

If WebKit does throw, the error happens inside a `useEffect` of the island, outside `SceneBoundary`. It could then unmount the whole island on iOS after a couple of seconds of dragging.

I could not verify this here, because no WebKit build matches this Playwright version. The `replaceState` pattern is pre-existing (DEC-20261211-1510), but continuous drags make this the most likely path to trigger it.

Fix: throttle or trail the URL write, for example with a 200 ms trailing debounce in the URL effect, or write on `pointerup`. Run one WebKit pass before closing the SPEC.

**M2 — Screen readers get no feedback on object positions (AnalogyControls.tsx:49-62, AnalogyMap.tsx:61).**

The keyboard path exists: a "Move object N with the arrow keys" button. Arrow presses change position silently, though. The map's `aria-label` gives only the count, but the techspec asks for "role=img + described objects".

Fix: add a short position text per object, for example `aria-describedby` on the move button pointing to "Heavy, left of centre", or a polite `aria-live` region updated on keyboard moves. Alternatively, list the objects in the map label: "object 1 heavy at left-centre; object 2 light at upper right".

**M3 — No GPU-buffer regression test for the analogy sheet or for switching views (tests/fabric-analogy.spec.ts).**

`fabric-3d.spec.ts` guards the `Well` against buffer pile-up for three sliders. `AnalogySheet` reuses the same pattern but has no such guard. Switching real ↔ analogy in a mounted scene also has none, although this commit makes that switch possible.

My probes show both are clean (14 → 14, and 18 stable over 10 toggles). Pin that as tests: reuse `countGlBuffers` with 30 arrow moves on `analogy-move-1`, and a loop of 10 view toggles with `< before + 8`.

**M4 — A 3D drag does not handle `pointercancel` or a lost capture (FabricScene.tsx:449-463).**

`dragging` is cleared only in `onPointerUp`. If the browser cancels the pointer, for example an OS gesture or a second finger starting a pinch, `dragging` stays set. `OrbitControls` then stays disabled (`enabled={dragging === null}`) until the user presses and releases on a ball again. The scene looks frozen.

The SVG map already handles `onPointerCancel`. Fix: add `onPointerCancel={() => setDragging(null)}` and `onLostPointerCapture={() => setDragging(null)}` to the mesh. Also clear `dragging` when `mode` changes or the dragged index no longer exists.

### 🟢 Low

**L1 — Redundant alias (SpacetimeFabric.tsx:99-113).** `const crossSection = flat;` adds nothing. Name the conditional `crossSection` directly. The name could also be `flatView`, since in analogy mode it is not a cross-section.

**L2 — Unused message (en.json: `fabric_analogy_object`).** Nothing references "Object {number}". Remove it, or use it in the position description from M2.

**L3 — The 3D drag test is weak (fabric-analogy.spec.ts:96-99).** It only asserts `x < 0.45`, so it would still pass if the drag also rotated the camera. Add a check that ball 1's screen x in `data-handles` stays put (±2 px), as the probe above did. That pins the OrbitControls interplay.

**L4 — `data-ready` is not re-armed when the mode changes (FabricScene.tsx:483, 502, 513).** `ready` stays `true` from the Real view. `view-toggle: in 3D …` can therefore pass before `AnalogySheet` has drawn. Consider `setReady(false)` on mode change, keyed on `props.mode`, so the attribute means "this mode has drawn".

**L5 — Duplicate radius formula (AnalogyMap.tsx:15, FabricScene.tsx:389).** `ballRadius` and `ballRadius3d` are the same expression. Import the exported `ballRadius` in `FabricScene`, or move it to `analogy.ts`, so the two renderers cannot drift.

**L6 — "Why only one object in Real shape" is shown only in the Analogy view (AnalogyControls.tsx:102).** main.md says "the toggle explains why". In the Real view nothing explains why the analogy objects disappear. Consider a short hint next to the toggle, or in the Real view when `analogy.length > 1`. This is optional: task 3.0's Why? section partly covers it.

## ✅ Positive Highlights

- **Invariant.** The badge is rendered outside the renderers. It is therefore present in SVG, in 3D, during the Suspense fallback and after a `SceneBoundary` fallback. The 3D `aria-label` says "analogy … not real geometry", and the SVG label says "Rubber-sheet analogy". `view-toggle` checks that the badge appears and disappears with the view.
- **GPU discipline.** `AnalogySheet` uses `writeAttribute` in place. Its geometry is memoized on `segments` and disposed on change or unmount, and the colour buffer is reused. I measured no leak from drags, weight changes or view switches.
- **3D drag.** Pointer capture uses r3f's object capture. The ray is intersected with a horizontal plane at the sheet height under the ball, so a grab does not jump (a 1 px nudge gives a 0.01 move). `OrbitControls` is disabled while dragging, and rotation works again afterwards.
- **SVG drag.** Pointer capture on the `<svg>`, coordinates through `getScreenCTM().inverse()` (correct under any CSS scaling), `touch-none select-none`, and cancel handled.
- **Keyboard and labels.** Each object has an arrow-key path and a labelled weight group, remove is disabled at 1 object, and add is disabled at 3. The 3D number labels are `aria-hidden` DOM spans that match the list numbers, which works around the drei `Html` empty-label issue noted in the journal.
- **Analogy-mode UI.** Analogy mode hides compress, exaggeration, probe and the clock-rate legend, in line with the techspec decision "no physical numbers on a picture". The badge and summary say "not to scale".
- **Task 1.0 follow-up.** M1 (depth clamp, tested at 63/100 segments), L1 (`-0`), L2 (NaN-safe move), L3 (shade stretch in the map) and most of L4 are done.
- **Mobile layout.** At 360 px axe reports no serious or critical violations in light or dark mode, and there is no horizontal overflow (tested).

## Standards Compliance

Standards source: CLAUDE.md, docs/CONSTITUTION.md, web/eslint.config (typescript-eslint), and the established style of `web/src/components/fabric/*`. Prettier runs at print width 120, as recorded in the journal.

| Standard | Status |
|----------|--------|
| Project code conventions | ✅ |
| Lint / format (`npm run lint`) | ✅ |
| Typecheck (`npm run check`) | ✅ 0 errors |
| Project language/runtime (TS strict, no `any`) | ✅ |
| i18n via Paraglide messages | ✅ (1 unused key, L2) |
| GPU memory (in-place uploads, disposal) | ✅ measured |
| Accessibility (keyboard path, labels, axe at 360 px) | ⚠️ M2 |
| Mobile layout 360 px | ⚠️ H1 |
| Invariant: analogy always labelled | ✅ |
| Tests (unit 673/673; e2e 28 passed, 1 skipped by design) | ⚠️ M3, L3 |

## Recommendations

1. H1: move the badge into normal flow, or otherwise off the SVG map, and test that a ball at `y = −0.9` can be hit.
2. M1: throttle the URL write during drags, and run one WebKit pass of `fabric-analogy.spec.ts` before closing the SPEC.
3. M4: handle `pointercancel` and lost capture in the 3D balls.
4. M3: add analogy GPU-buffer tests (keyboard moves, view toggles).
5. M2: give screen readers each object's position.
6. Low items L1–L6 when convenient.

## Verdict

**APPROVED WITH OBSERVATIONS.** Subtasks 2.1–2.4 are delivered. AC-1 (add up to 3, drag in SVG and 3D, wells overlap) and AC-2 (toggle and URL restore) are covered by passing e2e tests. The invariant holds in every renderer state. H1 is an isolated, recoverable layout bug: the keyboard or remove/add still work, and 3D is unaffected. It is small to fix, and I recommend fixing it before the SPEC closes, together with M1 and M4, because they affect the core touch interaction on phones.
