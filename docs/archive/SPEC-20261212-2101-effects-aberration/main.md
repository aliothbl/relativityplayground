# SPEC-20261212-2101: effects aberration

**Status:** done
**Size:** M
**Owner:** @aliothbl
**Created:** 2026-12-12 21:01
**Activated:** 2026-12-12 23:17
**Completed:** 2026-12-12 23:42
**Paused at:** —
**Final commit:** `32798a9`
**Keywords:** aberration, starfield, tunnel, canvas, see-it, doppler-tint, seeded, reduced-motion, fps
**Features:** web/scenarios
**Branch:** feat/effects-aberration
**Program:** relativity-playground
**Workspace:** —
**Origin:** product spec `docs/product-spec.md` § Phase 3: Seeing Relativity. User, 2026-12-12 20:59: "Fase 3"
**Summary:** Starfield aberration in Space Trip's "See it" panel: on a 2D canvas the stars bunch toward the front of the view as speed approaches light speed (the "tunnel"), tinted by Doppler.

## Goal

The third Phase 3 visual: near light speed the whole sky crowds into a bright circle ahead. It is the most striking picture of special relativity, and it reuses the aberration formula plus the Doppler colors.

## Scope

**IN:**
- A "Stars" tab in the "See it" panel: Canvas 2D forward view of a seeded, deterministic starfield (uniform over the sky, ~1,500 stars), drawn with an equidistant fisheye so the forward hemisphere fits the square. Each star's angle comes from `aberrationAngle`; its tint from `observedWavelength` through the effects-doppler spectrum module.
- A readout: "Stars within 30° of straight ahead: N of M" from the same model, so the bunching is also a number.
- A slow drift animation (stars streaming outward) when motion is allowed; reduced motion draws a static frame.
- A one-sentence caption and a Why? drawer (three depths) with the aberration formula and a raindrops-on-a-car-window analogy.
- PixiJS/WebGL only if the ×4-throttled frame-rate gate fails on Canvas 2D (product spec); the decision is logged.

**OUT:**
- Brightness boost (searchlight) and gravitational lensing
- Free-look camera; the view always faces forward

## Invariants

- ALWAYS star positions are a pure function of (seed, gap): the same URL draws the same sky
- ALWAYS the speed reads the same `gap` as the slider (single state)
- NEVER the readout and the picture disagree (both come from one model)

## Implementation

`scenarios/effects/sky.ts` (seeded PRNG, rest-frame directions, aberrated directions, fisheye projection, count within a cone; Vitest) and `components/effects/StarfieldView.tsx` (canvas, devicePixelRatio, one rAF loop that stops when the tab is hidden or the panel is off screen via IntersectionObserver).

### Data model

| Entity | Fields / change |
|---|---|
| — | no state change (reads `gap` and `see`) |

## Risks

- 1,500 stars × 60 fps on a mid-range phone — mitigation: precompute positions per gap, draw with a few `fillRect` batches per color bucket, pause off-screen; WebGL fallback only if the gate fails.
- A fisheye distorts — mitigation: the caption says it is a fisheye of the forward half of the sky.

## Success signals

- Users push the slider to 99%+ with the Stars tab open (the "tunnel" is shared: shared URLs with `see=stars`).

## Acceptance criteria

- [x] The Stars tab draws the starfield; at 0% about 6.7% of stars lie within 30° of ahead (the solid-angle share, (1 − cos 30°)/2) and at 99% more than 90% do; the readout updates with the slider (2026-12-12 23:36, commit `f1990da`, verify: exit 0) | verify: `cd web && npx playwright test space-trip --grep see-aberration`
- [x] The sky model is deterministic for a seed, the aberrated angle never exceeds the rest angle, and the cone count matches the analytic solid-angle fraction within 2% at 0% (2026-12-12 23:36, commit `f1990da`, verify: exit 0) | verify: `cd web && npx vitest run src/scenarios/effects/sky`
- [x] The visual has a one-sentence caption and a Why? drawer with three depths; axe reports no violations with the drawer open (2026-12-12 23:36, commit `f1990da`, verify: exit 0) | verify: `cd web && npx playwright test space-trip --grep see-aberration-why`
- [x] The animated starfield holds ≥ 55 fps median under ×4 CPU throttling; reduced motion draws one static frame; the loop stops when the panel is off screen (2026-12-12 23:37, commit `f1990da`, verify: exit 0) | verify: `cd web && npx playwright test fps --grep aberration`
