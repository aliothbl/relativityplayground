# SPEC-20261214-1115: lab minkowski

**Status:** done
**Size:** M
**Owner:** @aliothbl
**Created:** 2026-12-14 11:15
**Activated:** 2026-12-15 17:37
**Completed:** 2026-12-15 18:45
**Paused at:** —
**Final commit:** `4a950f8`
**Keywords:** lab, module-5, minkowski, predict-reveal, frame-switch
**Features:** web/scenarios, web/i18n
**Branch:** feat/lab-minkowski
**Program:** didactic-lab
**Workspace:** —
**Origin:** User 2026-12-14 11:13 pasted "Fase 3 — Laboratório didático" (recorded as docs/didactic-lab-spec.md); 11:14 chose deliveries 3A 1-2 · 3B 3-5 · 3C 6-7, Spanish alongside with owner review, clean science-book style, owner reviews for now
**Summary:** Lab module 5, Interactive Minkowski diagram: a sandbox spacetime diagram: the user places events and drags a speed slider; a second observer's axes tilt like scissors

## Goal

Module 5 of docs/didactic-lab-spec.md on the shared lab engine: question → prediction → reveal → explore, with the frame switch, slow motion and a per-scene link. It must make an enthusiast say "I finally get it".

## Scope

**IN:**
- Page /lab/minkowski/ (and /pt/, /es/) on the lab engine, reachable by direct link, noindex and not listed on the trail; lab-3b-launch lists it and lifts noindex (changed 2026-12-15 17:50 — same standing decision as modules 3 and 4, owner 2026-12-14: "Hidden until 3B (Recommended)"; lab-3b-launch invariant "NEVER a delivery public before the owner signs off")
- Scene: a sandbox spacetime diagram: the user places events and drags a speed slider; a second observer's axes tilt like scissors
- Shows: each event's coordinates in both systems
- Shows: light cones splitting past / future / elsewhere; outside-cone pairs can swap order, inside never (causality safe)
- Shows: hyperbolas of constant proper time; presets reopening the strikes of module 3 and the trip of module 4
- Controls: add/drag/remove events (native pointer events, large touch targets), observer speed, presets
- Prediction: e.g. "Can these two events swap order for some observer?"
- "Why?" drawer (Simple / Curious / Math): Simple: the scissors picture; Curious: causality and the light cone; Math: the Lorentz transform and the invariant interval
- Text description of the animation (screen readers) and reduce-motion still frames
- Strings in en/pt/es (Claude drafts pt/es; owner reviews in the delivery launch SPEC)
- Event list also editable by keyboard (accessible alternative to dragging)

**OUT:**
- Owner review of the texts and the usability check (delivery launch SPEC)

## Invariants

- ALWAYS every scene is a pure function scene(t, params, frame) driven by the shared simulation clock (lab-engine); the two frames come from the Lorentz transformation, never hand-tuned
- ALWAYS every number shown comes from web/physics (kinematics/special), never a literal
- NEVER a user-facing string outside the locale JSON files (P-3); en, pt and es in parity
- ALWAYS the whole scene state is in the URL; NEVER a cookie (P-5)

## Implementation

Scene module `web/src/lab/minkowski/` (pure scene functions + presets + URL codec, unit-tested) and an island in `web/src/components/lab/`, both on the lab-engine primitives. Prediction options and answers from the module's message keys.

### Data model

| Entity | Fields / change |
|---|---|
| `minkowski` URL state | module params, step (question/predict/reveal/explore), frame, playback rate |

## Risks

- Mid-range Android under 60 fps — mitigation: SVG with few nodes, transforms only, measure with the fps e2e harness (tests/fps.spec.ts)
- Texts over two sentences per screen in pt/es — mitigation: 360 px no-overflow e2e in all three locales

## Success signals

- Visitors who reach the reveal step of module 5 keep exploring (frame switch or slider used) instead of leaving.

## Acceptance criteria

- [x] The scene, prediction flow and frame switch match the spec's numbers in both frames (2026-12-15 17:50, commit `4a950f8`, verify: exit 0) | verify: `cd web && npx playwright test lab --grep minkowski-scene`
- [x] Every state of module 5 round-trips through the URL and a shared link reopens the same scene and step (2026-12-15 17:50, commit `4a950f8`, verify: exit 0) | verify: `cd web && npx playwright test lab --grep minkowski-url`
- [x] Why? with three depths, text description, reduce-motion, no serious axe violations and no horizontal scroll at 360 px in en/pt/es (2026-12-15 17:51, commit `4a950f8`, verify: exit 0) | verify: `cd web && npx playwright test lab --grep minkowski-a11y`
- [x] Full suites and lint stay green (2026-12-15 18:32, commit `4a950f8`, verify: exit 0) | verify: `cd web && npm test && npm run lint && npx playwright test`
