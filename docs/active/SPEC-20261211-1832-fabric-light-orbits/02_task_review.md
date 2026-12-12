# Review: Task 02 - Launch panel

**Reviewer:** AI Code Reviewer
**Date:** 2026-12-12
**Task file:** 02_task.md
**Review cycle:** 1/3
**Status:** CHANGES REQUESTED

## Summary

Commit 3d90e69 adds the "Light and orbits" panel and its supporting pieces:
- `LaunchPanel.tsx`: kind toggle, distance and speed sliders, the Launch button, a top-down SVG and the outcome readouts.
- The panel is wired into the Real view in `SpacetimeFabric.tsx`.
- A "Bending light" section in `FabricWhy`.
- `formatAngle` / `formatMultiple` in `labels.ts`, plus the messages in `en.json`.
- The e2e `fabric-launch.spec.ts` and the feature doc.

The light side is solid. Every number comes from `launch.ts`, so it traces back to `lightBending`. The 1.75″ AC passes in e2e, the drawn factor is printed, the capture copy is physically right (no ray that returns can come closer than 1.5 r_s), and the reduced-motion path is drawn at once (AC-2).

Task 1.0 cycle 2 (commit 2bbfdd9) changed the marble core. Marbles now start at ≥ 3 r_s for every body, an exact `reaches` rule decides surface hits, and a hit may be drawn as a fall. The light side is unaffected. The marble copy was not updated to match, and the panel now shows contradictory output in two places. I probed `marblePath` over the presets with a throwaway vitest run in the scratchpad (no repo files touched):

1. **Launching from a star's surface (distance slider at its end).** The outcome flips between orbit, hits and escape on 1e-9-level rounding, and the label and the drawing disagree. This comes from `launch.ts`, but it is reachable from the panel with the presets.
2. **Neutron star and black hole.** The marble copy still claims Newton and "1 = circular orbit". Meanwhile the panel shows exact-GR falls, with a "precess / differ from this path" caveat drawn under a spiral.

I did not rerun the gates. The caller reports them green at 2bbfdd9 (check 0 errors, lint clean, vitest 684, e2e 74/74), and the working tree is clean.

## Files Reviewed

| File | Status | Findings |
|------|--------|----------|
| web/src/components/fabric/LaunchPanel.tsx | ⚠️ Issues | 1 High (shared with en.json), 2 Low |
| web/src/scenarios/fabric/launch.ts (consumed; changed in 2bbfdd9) | ❌ Issues | 1 High |
| web/src/i18n/en.json | ⚠️ Issues | 1 High (copy), 2 Low |
| web/src/components/fabric/SpacetimeFabric.tsx | ✅ OK | 0 |
| web/src/components/fabric/FabricWhy.tsx | ✅ OK | 0 (copy in en.json, see L1) |
| web/src/scenarios/fabric/labels.ts | ✅ OK | 0 |
| web/tests/fabric-launch.spec.ts | ⚠️ Issues | 1 Medium |
| docs/features/web/scenarios.md | ⚠️ Issues | 1 Medium |

## Findings

### 🔴 Critical

No critical findings.

### 🟠 High

**H1. A marble launched from a star's surface gets an outcome decided by rounding, and the label contradicts the drawing.** Source: `web/src/scenarios/fabric/launch.ts:222` (`periapsis = p / (1 + e)`) and `:260` (`periapsis < radius`). Visible in: `LaunchPanel.tsx:125-132` and `:147`.

For stars whose radius is ≥ 3 r_s (Earth, Sun, white dwarf), the distance slider's end gives d === R exactly. For f ≥ 1 the start is the periapsis, so the periapsis should equal R. The computed `p/(1+e)` lands a few ulps (or, for the white dwarf at f = 1, 0.12 m) on either side of R. The probe results at t = 1:

| Preset, f | Outcome shown | Points drawn | Physically |
|---|---|---|---|
| Sun, 1.2 | "Hits the surface." | 361 (a full closed ellipse) | orbit (grazes the surface) |
| Sun, 1.0 / 1.05 / 1.4 | "Orbits: …" | 361 | orbit |
| White dwarf, 1.0 (circular) | "Hits the surface." | 2 (nothing visible) | circular orbit at the surface |
| White dwarf, 1.05 / 1.2 | "Hits the surface." | 361 | orbit |
| Earth, 1.45 | "Hits the surface." | 156 (an open hyperbola) | escape |
| Sun, 1.45 | "Escapes" | 133 | escape |

So the same launch reads "Orbits" on one star and "Hits the surface" on another. A full ellipse or an escaping hyperbola can also be captioned as a hit. When `sweep(radius)` never crosses R, it draws the whole conic. For f < 1 at the surface the hit is real, but the path has 2 points, so the view shows nothing but the start dot. This is the slider's natural end position, and the a11y test itself opens `ld=1`.

Suggested fix (in `launch.ts`, with unit tests):
```ts
// the launch point is an apsis: periapsis when f ≥ 1, apoapsis when f < 1
const periapsis = f >= 1 ? d : p / (1 + e);
```
- Also skip the exact `reaches` call when d ≤ R. It already is skipped, through `d > radius`.
- For f < 1 at the surface, either draw a visible short fall (`fallIn(start, radius / extent)` or a radial drop), or start the marble slider a hair above R (as the light slider does with `1 + 1e-6`).
- Add a test: for each star preset at t = 1, f ∈ [1, √2) → `orbit` with the full sweep, f ≥ √2 → `escape`, f < 1 → `hits` with a path that has visible length.

**H2. The marble copy contradicts the exact-GR outcomes introduced by 2bbfdd9.** `web/src/i18n/en.json:190, 204, 205`, `LaunchPanel.tsx:133-137`.

- **The speed label says "Marble speed (1 = circular orbit)" (`en.json:190`, the slider's aria-label).** Near compact objects, f = 1 does not orbit:
  - Neutron star: f = 1 hits the surface for every slider position from t ≈ 0.5 (5.9 r_s) to the end (3 r_s).
  - Black hole: f = 1 is captured across the whole range (3–4.5 r_s).

  The number is Newton's circular speed, and the label should say so.
- **The panel shows three conflicting lines for a black-hole capture (`marblePath` returns `caveat: true` for `captured`).** The lines are:
  - "Falls into the black hole. This outcome is worked out with full relativity…"
  - "Marbles follow Newton's gravity, which matches relativity far from the object."
  - "This close to a compact object real orbits drift (precess) and differ from this path."

  The drawn spiral is not an orbit and not a Newtonian path. The third line is wrong there.
- **For the new exact-only "hits" (for example, neutron star, f = 1, t ≥ 0.5) the panel says only "Hits the surface."** It adds the Newton note and the "precess / differ from this path" caveat. A reader sees a launch at "circular orbit" speed spiral into the star, with text that says the motion is Newtonian. Unlike the black-hole capture message, nothing explains that relativity decided it.

Suggested fix:
- Expose on `MarblePath` whether relativity decided the outcome, for example `exact: boolean`, true when `fallsIn` captured or when `reaches` hit but the Newtonian periapsis did not.
- In the panel:
  - for those cases, show a "hits" variant analogous to `fabric_launch_captured_marble` ("Hits the surface. Worked out with full relativity: this close in the pull is stronger than Newton's.");
  - suppress `fabric_launch_marble_caveat` when the drawn path is a fall (`captured`, or `exact` hits);
  - reword the Newton note so it does not claim the path shown is Newtonian when it is not.
- Rename the label "Marble speed (1 = Newton's circular speed)", or similar.

### 🟡 Medium

**M1. The feature doc describes the pre-2bbfdd9 marble rules.** `docs/features/web/scenarios.md:39` says "For marbles it is the surface, or 3 r_s for a black hole". `minDistance` is now max(R, 3 r_s) for every body. Line 43 says "hits when periapsis < R. Black-hole capture is decided exactly by `fallsIn`". The surface hit now also uses the exact `reaches(d, v, mass, R)`, and an exact-only hit is drawn as a fall. R.7 validates features by content at archive. Update both sentences, and add the surface-launch gotcha once H1 is fixed.

**M2. The e2e never exercises the marble outcomes that changed.** `web/tests/fabric-launch.spec.ts` covers light pass, light capture, Sun orbit, Sun escape and the animation. No test covers a marble `hits` or `captured`, the exact-rule copy, or a surface launch. The a11y run uses `neutron-star&ld=0.5&lf=1.2`, which is an orbit. Add these cases:
- `?v=1&o=neutron-star&l=marble&ld=1&lf=1`: data-outcome `hits`, the relativity copy from H2, no precess caveat.
- `?v=1&o=black-hole&l=marble&ld=1&lf=1`: `captured`.
- `?v=1&o=sun&l=marble&ld=1&lf=1.2`: `orbit` (the H1 regression).

### 🟢 Low

**L1. The Why? copy says the bend is always enlarged.** `en.json:207`: "The path is drawn with the bend enlarged by a stated factor, because the true bend would be invisible." Near the neutron star and black hole, the panel says "Bend drawn at true size." (k = 0). Suggest: "…usually drawn with the bend enlarged by a stated factor…".

**L2. Unused message.** `en.json:200`: `fabric_launch_outcome` ("What happens") is not referenced anywhere. Remove it or use it as the list's heading or label.

**L3. `data-complete` is true for one commit before the animation starts.** `LaunchPanel.tsx:61, 78, 245`. `setDrawing(true)` runs inside the effect after the commit that mounts the SVG, so `data-complete="true"` is briefly visible on the first Launch with motion. As a result, the `light` e2e (motion on) can pass its `data-complete` check before drawing begins. Users are unaffected. To fix, set `drawing` in the click handler when reduced motion is off, or derive it from `run`.

**L4. The live region appears together with its first content and updates on every slider step.** `LaunchPanel.tsx:273`: `<ul aria-live="polite">` is mounted only once `launch !== null`, so screen readers often skip the first outcome. While someone drags a slider it re-announces at each of the 200 steps. Keep the live region always mounted (empty before launch). You could also announce only on Launch and keep the slider's `aria-valuetext` for dragging.

**L5. Moving a slider or the kind toggle before pressing Launch creates the launch and shows the path.** `LaunchPanel.tsx:55`: `set()` calls `onChange`. The Launch button then only animates. If this is intended (shareable state), it is fine. If not, keep the edits local until the first Launch.

## ✅ Positive Highlights

- One source for numbers. The panel computes nothing physical. The angle, drawn factor, outcome and period all come from `launch.ts` → `web/src/physics`, which honours the SPEC invariant.
- `formatAngle` handles the missing Intl arc-second unit cleanly through messages, and the gotcha is recorded in the feature doc.
- The panel is self-contained SVG, so it behaves the same under 3D, SVG fallback, reduced motion and no WebGL. The 3D chunk is untouched, as the techspec decided.
- The animation is careful: rAF with cleanup, the dash style is reset on stop, any input change ends a running draw, and reduced motion skips the dash entirely. The e2e asserts that `strokeDashoffset` is empty.
- Good accessibility basics: a labelled section, an aria-label on the toggle group, `aria-valuetext` on both sliders, `role="img"` with a descriptive label, and axe in light and dark at 360 px.
- The light copy is accurate after 2bbfdd9. The capture sentence (photon sphere, 1.5 r_s) is exact. The caveat triggers on δ > 0.1 rad. The light "hits" message stays unreachable, as documented.
- The e2e drives everything through ARIA and keyboard (Home/End/arrows) and checks URL round trips.

## Standards Compliance

Standards source: CLAUDE.md, docs/RULES.md, techspec.md, repo ESLint/Prettier (print-width 120) and the established style of `web/src/components/fabric/*`.

| Standard | Status |
|----------|--------|
| Project code conventions (React islands, Radix, Paraglide messages, Tailwind dark variants) | ✅ |
| Lint / format | ✅ (caller: lint clean at 2bbfdd9) |
| TypeScript strictness (no `any`, typed props) | ✅ |
| SPEC invariant (angle = library value) | ✅ |
| Physics copy consistent with the launch core | ❌ (H1, H2) |
| Accessibility (axe, keyboard, reduced motion) | ✅ (L4 minor) |
| Feature doc (R.7 living memory) | ⚠️ (M1) |
| Tests | ⚠️ (vitest 684 / e2e 74 green per caller; M2 coverage gap) |

## Recommendations

1. Fix H1 in `launch.ts`: compute the periapsis analytically for f ≥ 1, and give surface launches with f < 1 a visible path. Add unit tests over the star presets at t = 1.
2. Fix H2: add an `exact` flag (or equivalent) to `MarblePath`, add a relativity-decided "hits" message, drop the precess caveat under falls, and relabel the speed as Newton's circular speed.
3. Add the three e2e cases in M2.
4. Update `docs/features/web/scenarios.md` lines 39 and 43 (M1).
5. Low items L1–L5 as time permits.

## Verdict

**CHANGES REQUESTED.** There are two High findings, both from the marble side after 2bbfdd9:
- H1: rounding-dependent outcomes at the surface, with a caption that contradicts the drawing.
- H2: copy that contradicts the exact-GR outcomes.

The light half, the animation, reduced motion, the Why? section and the wiring are good, and AC-1 is met. AC-2's "a marble can orbit" also holds at the Sun. Fix H1, H2, M1 and M2, then request cycle 2.
