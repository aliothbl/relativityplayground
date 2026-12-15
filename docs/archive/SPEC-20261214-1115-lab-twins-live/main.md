# SPEC-20261214-1115: lab twins live

**Status:** done
**Size:** M
**Owner:** @aliothbl
**Created:** 2026-12-14 11:15
**Activated:** 2026-12-15 07:43
**Completed:** 2026-12-15 12:26
**Paused at:** —
**Final commit:** `c3869a1`
**Keywords:** lab, module-4, twins-live, predict-reveal, frame-switch
**Features:** web/scenarios, web/i18n
**Branch:** feat/lab-twins-live
**Program:** didactic-lab
**Workspace:** —
**Origin:** User 2026-12-14 11:13 pasted "Fase 3 — Laboratório didático" (recorded as docs/didactic-lab-spec.md); 11:14 chose deliveries 3A 1-2 · 3B 3-5 · 3C 6-7, Spanish alongside with owner review, clean science-book style, owner reviews for now
**Summary:** Lab module 4, Twin paradox, live: split screen — the ship going to a star and back above, a live spacetime diagram below (Earth twin straight line, traveler "V")

## Goal

Module 4 of docs/didactic-lab-spec.md on the shared lab engine: question → prediction → reveal → explore, with the frame switch, slow motion and a per-scene link. It must make an enthusiast say "I finally get it".

## Scope

**IN:**
- Page /lab/twins-live/ (and /pt/, /es/) on the lab engine, reachable by direct link, noindex and not listed on the trail; lab-3b-launch lists it and lifts noindex (changed 2026-12-15 07:45 — same standing decision as module 3, owner 2026-12-14: "Hidden until 3B (Recommended)"; lab-3b-launch invariant "NEVER a delivery public before the owner signs off")
- Scene: split screen — the ship going to a star and back above, a live spacetime diagram below (Earth twin straight line, traveler "V")
- Shows: birthday marks on both lines, fewer on the "V"
- Shows: yearly light signals as 45° lines: received slowly on the way out, in quick succession after the turnaround
- Shows: at the turnaround the traveler's lines of "now" swing; the symmetry breaks because only the traveler changed frames
- Controls: distance to the star, speed, view the diagram from the traveler's frame on the way out and back
- Prediction: e.g. "Who is younger when they meet again — and why isn't it symmetric?"
- "Why?" drawer (Simple / Curious / Math): Simple: only the traveler turns around; Curious: the signals (Doppler) view; Math: proper time along each worldline
- Text description of the animation (screen readers) and reduce-motion still frames
- Strings in en/pt/es (Claude drafts pt/es; owner reviews in the delivery launch SPEC)
- Diagram in SVG + d3-scale from lorentzEvent; reuses the Space Trip ship and diagram styles

**OUT:**
- Owner review of the texts and the usability check (delivery launch SPEC)

## Invariants

- ALWAYS every scene is a pure function scene(t, params, frame) driven by the shared simulation clock (lab-engine); the two frames come from the Lorentz transformation, never hand-tuned
- ALWAYS every number shown comes from web/physics (kinematics/special), never a literal
- NEVER a user-facing string outside the locale JSON files (P-3); en, pt and es in parity
- ALWAYS the whole scene state is in the URL; NEVER a cookie (P-5)

## Implementation

Scene module `web/src/lab/twins-live/` (pure scene functions + presets + URL codec, unit-tested) and an island in `web/src/components/lab/`, both on the lab-engine primitives. Prediction options and answers from the module's message keys.

### Data model

| Entity | Fields / change |
|---|---|
| `twins-live` URL state | module params, step (question/predict/reveal/explore), frame, playback rate |

## Risks

- Mid-range Android under 60 fps — mitigation: SVG with few nodes, transforms only, measure with the fps e2e harness (tests/fps.spec.ts)
- Texts over two sentences per screen in pt/es — mitigation: 360 px no-overflow e2e in all three locales

## Success signals

- Visitors who reach the reveal step of module 4 keep exploring (frame switch or slider used) instead of leaving.

## Acceptance criteria

- [x] The scene, prediction flow and frame switch match the spec's numbers in both frames (2026-12-15 12:24, commit `c3869a1`, verify: exit 0) | verify: `cd web && npx playwright test lab --grep twins-live-scene`
- [x] Every state of module 4 round-trips through the URL and a shared link reopens the same scene and step (2026-12-15 12:24, commit `c3869a1`, verify: exit 0) | verify: `cd web && npx playwright test lab --grep twins-live-url`
- [x] Why? with three depths, text description, reduce-motion, no serious axe violations and no horizontal scroll at 360 px in en/pt/es (2026-12-15 12:24, commit `c3869a1`, verify: exit 0) | verify: `cd web && npx playwright test lab --grep twins-live-a11y`
- [x] Full suites and lint stay green (2026-12-15 12:26, commit `c3869a1`, verify: exit 0) | verify: `cd web && npm test && npm run lint && npx playwright test`
