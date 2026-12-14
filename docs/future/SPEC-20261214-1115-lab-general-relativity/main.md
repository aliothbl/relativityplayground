# SPEC-20261214-1115: lab general relativity

**Status:** draft
**Size:** M
**Owner:** @aliothbl
**Created:** 2026-12-14 11:15
**Activated:** —
**Completed:** —
**Paused at:** —
**Final commit:** —
**Keywords:** lab, module-7, general-relativity, predict-reveal, frame-switch
**Features:** web/scenarios, web/i18n
**Branch:** —
**Program:** didactic-lab
**Workspace:** —
**Origin:** User 2026-12-14 11:13 pasted "Fase 3 — Laboratório didático" (recorded as docs/didactic-lab-spec.md); 11:14 chose deliveries 3A 1-2 · 3B 3-5 · 3C 6-7, Spanish alongside with owner review, clean science-book style, owner reviews for now
**Summary:** Lab module 7, General relativity: Einstein's elevator: a person in a closed elevator cannot tell rest on Earth from acceleration in space; a light beam crossing it bends in both cases

## Goal

Module 7 of docs/didactic-lab-spec.md on the shared lab engine: question → prediction → reveal → explore, with the frame switch, slow motion and a per-scene link. It must make an enthusiast say "I finally get it".

## Scope

**IN:**
- Page /lab/general-relativity/ (and /pt/, /es/) on the lab engine, listed on the trail page
- Scene: Einstein's elevator: a person in a closed elevator cannot tell rest on Earth from acceleration in space; a light beam crossing it bends in both cases
- Shows: the elevator side by side at rest on Earth and accelerating in space, with the same bent beam
- Shows: a guided predict-and-reveal script that opens the Spacetime Fabric (/spacetime-fabric/) at curved grid and orbits
- Shows: the GPS question "How far off would GPS be per day without relativity?" before opening the existing GPS story (≈ 10 km)
- Controls: elevator: Earth / space toggle, acceleration; links into the Fabric and Gravity Clocks with preset URLs
- Prediction: "How far off would GPS be per day without relativity?" — 10 m / 1 km / 10 km
- "Why?" drawer (Simple / Curious / Math): Simple: gravity and acceleration look the same from inside; Curious: the equivalence principle; Math: light-bending estimate in the elevator
- Text description of the animation (screen readers) and reduce-motion still frames
- Strings in en/pt/es (Claude drafts pt/es; owner reviews in the delivery launch SPEC)

**OUT:**
- Owner review of the texts and the usability check (delivery launch SPEC)
- Rebuilding the Fabric or the GPS story (linked, not duplicated)

## Invariants

- ALWAYS every scene is a pure function scene(t, params, frame) driven by the shared simulation clock (lab-engine); the two frames come from the Lorentz transformation, never hand-tuned
- ALWAYS every number shown comes from web/physics (kinematics/special), never a literal
- NEVER a user-facing string outside the locale JSON files (P-3); en, pt and es in parity
- ALWAYS the whole scene state is in the URL; NEVER a cookie (P-5)

## Implementation

Scene module `web/src/lab/general-relativity/` (pure scene functions + presets + URL codec, unit-tested) and an island in `web/src/components/lab/`, both on the lab-engine primitives. Prediction options and answers from the module's message keys.

### Data model

| Entity | Fields / change |
|---|---|
| `general-relativity` URL state | module params, step (question/predict/reveal/explore), frame, playback rate |

## Risks

- Mid-range Android under 60 fps — mitigation: SVG with few nodes, transforms only, measure with the fps e2e harness (tests/fps.spec.ts)
- Texts over two sentences per screen in pt/es — mitigation: 360 px no-overflow e2e in all three locales

## Success signals

- Visitors who reach the reveal step of module 7 keep exploring (frame switch or slider used) instead of leaving.

## Acceptance criteria

- [ ] The scene, prediction flow and frame switch match the spec's numbers in both frames | verify: `cd web && npx playwright test lab --grep general-relativity-scene`
- [ ] Every state of module 7 round-trips through the URL and a shared link reopens the same scene and step | verify: `cd web && npx playwright test lab --grep general-relativity-url`
- [ ] Why? with three depths, text description, reduce-motion, no serious axe violations and no horizontal scroll at 360 px in en/pt/es | verify: `cd web && npx playwright test lab --grep general-relativity-a11y`
- [ ] Full suites and lint stay green | verify: `cd web && npm test && npm run lint && npx playwright test`
