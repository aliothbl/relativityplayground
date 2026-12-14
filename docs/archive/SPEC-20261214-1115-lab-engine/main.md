# SPEC-20261214-1115: lab engine

**Status:** done
**Size:** M
**Owner:** @aliothbl
**Created:** 2026-12-14 11:15
**Activated:** 2026-12-14 13:45
**Completed:** 2026-12-14 15:11
**Paused at:** —
**Final commit:** `7057e39`
**Keywords:** lab, simulation-clock, frame-switch, predict-reveal, trail, playback, url-state, reduced-motion
**Features:** web/scenarios, web/shell, web/i18n
**Branch:** feat/lab-engine
**Program:** didactic-lab
**Workspace:** —
**Origin:** User 2026-12-14 11:13 pasted "Fase 3 — Laboratório didático" (recorded as docs/didactic-lab-spec.md); 11:14 chose deliveries 3A 1-2 · 3B 3-5 · 3C 6-7, Spanish alongside with owner review, clean science-book style, owner reviews for now
**Summary:** Shared Didactic Lab engine: simulation clock with pause/slow motion/frame step, animated frame switch, question → prediction → reveal → explore flow, URL state, trail page.

## Goal

Delivery 3A builds what every module reuses, so modules 1–7 are only scenes and texts. Users learn the controls once.

## Scope

**IN:**
- Simulation clock: one t drives everything; play/pause, rate 0.1×–2×, frame step back/forward, reduce-motion = paused key frames
- Frame switch component ("View from the train / platform", generic labels per module) with an animated transition that interpolates the Lorentz-transformed scene
- Predict-reveal flow: options or a draggable value, locked until answered; reveal with the common-mistake line when wrong; explore unlocks sliders; predictions stay in the browser
- Lab URL codec (module, step, params, frame, rate) on the existing `v=1` query pattern
- Trail page /lab/ (and /pt/lab/, /es/lab/) listing modules 1–7 in order, any openable directly; modules not shipped yet hidden
- Lab Why? drawer = existing drawer (Simple / Curious / Math) with step-by-step KaTeX reveal
- Clean science-book visual style (flat SVG, thin lines, site palette) as shared primitives (train, platform, person, radar, mirror, photon)
- Each module lazy-loaded

**OUT:**
- Any module scene (own SPECs)
- Analytics events for predictions

## Invariants

- ALWAYS pausing or rewinding = changing t only (scenes are pure)
- NEVER a cookie; predictions only in memory/localStorage (P-5)
- NEVER a user-facing string outside the locale JSON files (P-3)

## Implementation

`web/src/lab/engine/` (clock, codec, flow state machine — pure, unit-tested) + `web/src/components/lab/` (Controls, FrameSwitch, PredictReveal, Trail). Motion only for UI transitions; scene positions come from t. Pages under `src/pages/[...locale]/lab/`.

### Data model

| Entity | Fields / change |
|---|---|
| Lab URL state | m (module), s (step), f (frame), r (rate), module params |
| `SimClock` | t, rate, playing |

## Risks

- Engine over-designed before a real module — mitigation: built with module 1 as its first consumer (lab-train-light starts right after)
- requestAnimationFrame drift — mitigation: t from performance.now deltas × rate, clamped

## Success signals

- Module SPECs 1–7 need no engine change beyond small additions.

## Acceptance criteria

- [x] Clock, codec and flow state machine pass their unit tests (pause/rate/step, round-trip, locked explore) (2026-12-14 15:07, commit `7057e39`, verify: exit 0) | verify: `cd web && npx vitest run src/lab/engine`
- [x] The trail page lists the shipped modules in order in en/pt/es and the controls work by keyboard and touch with no serious axe violations at 360 px (2026-12-14 15:07, commit `7057e39`, verify: exit 0) | verify: `cd web && npx playwright test lab --grep lab-engine`
- [x] Full suites and lint stay green (2026-12-14 15:09, commit `7057e39`, verify: exit 0) | verify: `cd web && npm test && npm run lint && npx playwright test`
