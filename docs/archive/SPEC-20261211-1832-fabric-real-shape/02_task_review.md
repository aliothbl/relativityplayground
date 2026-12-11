# Review: Task 02 - Page, island, controls, probe panel, SVG cross-section, Why drawer, URL sync

**Reviewer:** AI Code Reviewer
**Date:** 2026-12-11
**Task file:** 02_task.md
**Review cycle:** 1/3
**Status:** APPROVED WITH OBSERVATIONS

## Summary

Task 2.0 adds the unlisted `noindex` page `/[locale]/spacetime-fabric/` and the `SpacetimeFabric` island. The island owns `FabricState`, reads the URL after hydration, writes it back with `replaceState` and sets `data-loaded`. It renders the controls: ObjectPicker (presets plus custom mass/unit/radius with validation), CompressSlider (log scale with a Buchdahl tick), ExaggerationSlider (factor shown on screen) and ProbePanel (probe slider plus five readouts). It also renders the SVG cross-section (clock-rate gradient, object, horizon, tap/drag to probe), the Legend and the "Why?" drawer. The drawer is built on a new shared `components/Drawer.tsx`, and Space Trip's ExplainDrawer now uses that same component with no change in behavior. Every number goes through `scenarios/fabric/*` and on to `web/src/physics` (P-1). Every user-facing string comes from Paraglide and every number from Intl (P-3).

Overall quality is high. The components are thin, the state is the single source of truth, and keyboard and screen-reader support rests on Radix primitives with `aria-valuetext`. The e2e suite asserts hand-checkable reference values. Earth at the surface loses 21.9 ms/yr. A 1.4 M☉ / 12 km neutron star gives rate 0.8096 and 58.7 % c. I checked these by hand and they are correct. I found no Critical or High issues. The observations are one edge-case UI bug on a URL-only path and several places where the e2e tests are weaker than their names suggest, most importantly the `fallback` tests, which cannot fail until task 3.0 adds renderer selection.

Commands run (all green): `npx vitest run` (664 passed), `npm run check` (0 errors), `npm run lint` (clean, including `i18next/no-literal-string`), `npm run build && npx playwright test tests/fabric.spec.ts tests/explain.spec.ts` (18 passed, 360×740 mobile project).

## Files Reviewed

| File | Status | Findings |
|------|--------|----------|
| web/src/components/fabric/SpacetimeFabric.tsx | ✅ OK | 1 (Low) |
| web/src/components/fabric/ObjectPicker.tsx | ⚠️ Issues | 2 (1 Medium, 1 Low) |
| web/src/components/fabric/CompressSlider.tsx | ✅ OK | 1 (Low) |
| web/src/components/fabric/ExaggerationSlider.tsx | ✅ OK | 0 |
| web/src/components/fabric/ProbePanel.tsx | ✅ OK | 1 (Low) |
| web/src/components/fabric/Legend.tsx | ✅ OK | 0 |
| web/src/components/fabric/FabricCrossSection.tsx | ✅ OK | 1 (Low) |
| web/src/components/fabric/FabricWhy.tsx | ✅ OK | 0 |
| web/src/components/Drawer.tsx | ✅ OK | 0 |
| web/src/components/space-trip/ExplainDrawer.tsx | ✅ OK | 0 |
| web/src/layouts/Base.astro | ✅ OK | 1 (Low) |
| web/src/pages/[locale]/spacetime-fabric/index.astro | ✅ OK | 0 |
| web/src/i18n/en.json | ✅ OK | 1 (Low) |
| web/tests/fabric.spec.ts | ⚠️ Issues | 3 (Medium) |

Note: `web/src/scenarios/fabric/labels.ts` has no uncommitted diff. Its helpers (`massText`, `objectLabel`, `formatScientific`, ...) are already in af1734e, so I reviewed them only as dependencies.

## Findings

### 🔴 Critical

No critical findings.

### 🟠 High

No high findings.

### 🟡 Medium

**M1 — A custom black hole restored from the URL shows a validation error, and its mass cannot be edited.**
`web/src/components/fabric/ObjectPicker.tsx:50` and `:65`. `state.ts` accepts `o=custom&…&r0=bh` as a valid custom black hole (`radiusKm: null`). The picker then seeds `radiusText` with `String(custom.radiusKm ?? "")`, which is `""`, so `radiusInvalid` is true. The result is `aria-invalid="true"` on the radius field and a `role="alert"` message ("Enter a radius above 0…") for a state that is valid. Worse, `apply()` requires a valid radius, so typing a new mass for this object is silently ignored. Only a hand-written or older URL reaches this path, because the UI itself never produces `r0=bh`. A related oddity: choosing Custom while the black-hole preset is active seeds `radiusKm: 10` (line 32, `?? 10`), which turns a 10 M☉ black hole into a 10 km "star" that is immediately collapsed.
Suggested fix (pick one). (a) Have the picker treat an empty radius as "black hole" when the object is a custom black hole, and allow `apply` with `radiusKm: null`. (b) Drop `r0=bh` from the decoder, so a custom object always has a radius, and seed a black hole's custom radius with something meaningful, such as `schwarzschildRadius(mass)/1000` (it collapses at once) or a documented constant. Either way, add an e2e or unit case for `?v=1&o=custom&m=10&mu=sun&r0=bh`.

**M2 — The `fallback` e2e tests cannot fail yet (AC-4).**
`web/tests/fabric.spec.ts:107-136`. `data-renderer` is hard-coded to `"svg"` (`SpacetimeFabric.tsx:78`), and ProbePanel is shared by both renderers. So the baseline run (`normal`) and the reduced-motion/no-WebGL run render the same component tree, and `toEqual(normal)` compares the page with itself. That is acceptable for this task's scope, because renderer selection arrives in task 3.0. But AC-4's `verify:` points at these tests, and `specctl check` would close AC-4 against a check that proves nothing.
Suggested fix: do not tick AC-4 until task 3.0. In 3.0, (1) assert `data-renderer="webgl"` in the baseline when a WebGL context is available, or skip with a reason; (2) keep the `data-renderer="svg"` assertions under reduced motion and without WebGL; (3) also assert that the SVG probe marker sits at the same fraction as the 3D probe (for example via a `data-probe` attribute), so "same probe values" covers the renderer and not just the shared panel. Record this in tasks.md or the 03_task notes.

**M3 — AC-1 "the right well" is not checked by e2e, and coverage of presets and custom objects is thin.**
`web/tests/fabric.spec.ts:14-59`. The `probe` tests assert readouts only. `FabricCrossSection` exposes `data-depth` (line 66), but no test reads it, so the "well" half of AC-1 rests entirely on the task 1.0 unit tests for `crossSection`. The white dwarf preset is never exercised, and the Sun is checked only for `probe-lost` and the summary. In the custom test, clicking Custom on the neutron star seeds exactly 1.4 / sun / 12 (`customFrom`), so the three `fill()` calls rewrite the existing values. The test never shows that a typed, different object changes the numbers, and the Earth-mass unit is never used.
Suggested fix: (a) assert `cross-section[data-depth]` for at least two objects against `depthAt(0, …)·10^k/extent` (hard-code the expected values as the readouts already are), and check that it changes when the exaggeration changes. (b) Add the white dwarf at `p=0.25`. (c) In the custom test, first enter a different object (for example `1` / `earth` / `6371`) and assert Earth-like numbers, then enter the neutron-star values and compare with the preset.

**M4 — The collapse test does not test what its comment says, and the boundary is not checked in e2e.**
`web/tests/fabric.spec.ts:76-79`. The comment says "Just above the limit it is still a (very compact) star: step back a little". But `Home` jumps to position 0, the Sun's full 695,700 km radius. The test never checks a radius just above 9/8 r_s (still a star) or the visible tick at the limit (`compress-limit`). The boundary is unit-tested (`fabric.test.ts:106`), so this is a fidelity issue, not missing coverage of the rule.
Suggested fix: from `End`, step back one `ArrowLeft`/`PageDown` at a time until `data-black-hole="false"`. Then assert that the readout radius is above `9/8·r_s` (≈ 3.32 km for the Sun) and that pressing `ArrowRight` collapses it again. Alternatively, open `?v=1&o=sun&rk=3.4` and `rk=3.3` and assert star and black hole respectively. Also assert that `compress-limit` is visible. Fix the comment.

### 🟢 Low

- **L1 — `aria-live` on the compress readout announces every step.** `CompressSlider.tsx:73`. The thumb already has `aria-valuetext={readout}`, so screen readers hear each value twice while dragging. Make only the collapse message live, for example a separate visually hidden `<p aria-live="polite">` that renders `fabric_compress_collapsed` only when `collapsed`.
- **L2 — Hard-coded `id="probe-heading"`.** `ProbePanel.tsx:51-52`. Everywhere else uses `useId()`. If the panel is ever rendered twice (for example a comparison view in the analogy SPEC), the ids would collide. Use `useId()` for consistency.
- **L3 — British "centre" next to US "kilometers"/"millimeters"/"Center".** `en.json` `fabric_probe_label` and `fabric_probe_distance` (lines 132 and 134). Intl `en` produces US unit names, and the existing key `dest_galactic_center` uses "Center". Use "center".
- **L4 — The "Event horizon" SVG label is small at 360 px.** `FabricCrossSection.tsx:99`. `fontSize="0.06"` in a 2.1-unit viewBox comes out at about 10 px on a 360 px screen. Consider 0.075–0.08, or a CSS `font-size` with a minimum.
- **L5 — `canonical` together with `noindex`.** `Base.astro`: a page with `noindex` still emits `<link rel="canonical">` to itself. This is harmless, but search engines treat it as a mixed signal. You could drop the canonical when `noindex` is set. This is optional; the analogy SPEC removes `noindex` anyway.
- **L6 — Editing a custom field resets the compression and the exaggeration.** `SpacetimeFabric.tsx:70-71`. `ObjectPicker` calls `selectObject` for every valid keystroke, which resets `radiusKm` and `exaggeration`. This is defensible (a new object starts uncompressed), but it surprises a user who compresses and then tweaks the mass. Consider keeping the user's exaggeration (only capped). At minimum, document the reset.
- **L7 — Cross-scenario import.** `ProbePanel.tsx` and `Legend.tsx` import `formatDuration` from `scenarios/space-trip/duration`. Now that two scenarios use it, consider moving it to `lib/format.ts`. This is optional, for task 4.0 polish.

## ✅ Positive Highlights

- **Clean Drawer extraction.** `components/Drawer.tsx` keeps every Space Trip test id (`why-button`, `why-drawer`, `why-close`) through the `testId` prefix, and `explain.spec.ts` (keyboard, focus trap, Esc, axe) still passes untouched. Fabric gets the same focus-trapped dialog without any new code.
- **Strong URL sync.** The URL is read after hydration, so SSR and client markup match. `replaceState` runs only after load. The e2e checks an exact round trip of `search` across a reload and that `history.length` does not grow (`fabric.spec.ts:94-98`). Invalid input falls back field by field and is covered.
- **Invalid input never reaches the state.** The custom form validates before `onChange` and uses `aria-invalid` with `aria-describedby` pointing at a `role="alert"` message. The e2e test proves that the probe values do not change after an invalid radius.
- **Collapse comes from state, not mutation.** `isCollapsed`/`bodyOf` drive `data-black-hole`, the horizon group, the legend ("At the horizon: time stops") and the readout, so dragging back re-inflates the star. This matches the techspec decision and the invariant "never a static star below 9/8 r_s".
- **Accessible controls.** Every slider thumb has a translated `aria-label` and an `aria-valuetext` with the formatted value. The SVG is `role="img"` with a localized label. Tap-to-probe has a keyboard alternative (the probe slider). axe reports no serious or critical violations in four states (default, collapsed, invalid custom, open drawer) in both themes, and there is no horizontal scroll at 360 px.
- **P-3 is followed.** No literal UI strings (lint enforces it). Plurals go through `Intl.PluralRules` (`massText`), large factors use compact long notation ("10 billion"), and validation limits are formatted with Intl. Reusing `formatDuration` keeps durations worded the same as in Space Trip.
- **The e2e expectations are real reference values.** They are not snapshots of the implementation. I recomputed by hand: Earth 21.9 ms/yr and 11.2 km/s, Sun ≈ 67 s/yr, neutron star 0.8096 and 58.7 % c.
- **The noindex/unlinked decision (user decision 2) is implemented and tested**, including that `/en/` has no link to the page.

## Standards Compliance

Standards source: CLAUDE.md, docs/CONSTITUTION.md (P-1, P-3, P-4, P-5, P-6), techspec § Key Decisions, ESLint config (`i18next/no-literal-string`), existing Space Trip conventions.

| Standard | Status |
|----------|--------|
| Project code conventions (Space Trip patterns: pure modules, replaceState, data-loaded) | ✅ |
| Lint / format (`npm run lint`) | ✅ |
| Typecheck (`npm run check`, 0 errors) | ✅ |
| P-1 numbers only from `web/src/physics` | ✅ |
| P-3 i18n (Paraglide + Intl, no literal strings) | ✅ (L3 spelling only) |
| P-4 state in the URL | ✅ (M1 edge case for a custom black hole) |
| Accessibility (keyboard, labels, axe) | ✅ (L1, L4 minor) |
| User decision 2 (unlinked + noindex) | ✅ |
| Tests (unit + e2e) | ⚠️ All green, but `fallback` cannot fail yet (M2), and the well/preset/boundary checks are thin (M3, M4) |

## Recommendations

1. Fix M1 (custom black hole from the URL) and add a regression case.
2. Strengthen the `probe` and `collapse` e2e tests (M3, M4): `data-depth` assertions, white dwarf, a custom object different from the seed, a near-boundary star vs. black hole, and the `compress-limit` tick.
3. Do not close AC-4 on the current `fallback` tests. Carry M2 into task 3.0, where the renderer becomes real, and record this in tasks.md or 03_task.md.
4. Fix the Low items, preferably L1 and L3, during task 4.0 polish at the latest.

## Verdict

**APPROVED WITH OBSERVATIONS.** There are no Critical or High findings. Typecheck, lint, 664 unit tests and 18 e2e tests pass. The implementation covers subtasks 2.1–2.7 and follows P-1, P-3 and P-4. Next steps: fix M1 and tighten M3 and M4 in this branch (they are small), and make sure AC-4 is verified only after task 3.0 turns M2's tests into real checks.
