# SPEC-20261214-1115: lab starflight

**Status:** draft
**Size:** M
**Owner:** @aliothbl
**Created:** 2026-12-14 11:15
**Activated:** —
**Completed:** —
**Paused at:** —
**Final commit:** —
**Keywords:** lab, module-6, starflight, predict-reveal, frame-switch
**Features:** web/scenarios, web/i18n
**Branch:** —
**Program:** didactic-lab
**Workspace:** —
**Origin:** User 2026-12-14 11:13 pasted "Fase 3 — Laboratório didático" (recorded as docs/didactic-lab-spec.md); 11:14 chose deliveries 3A 1-2 · 3B 3-5 · 3C 6-7, Spanish alongside with owner review, clean science-book style, owner reviews for now
**Summary:** Lab module 6, What the universe looks like near c: a first-person flight through a real star field (Hipparcos/HYG subset, ~9,000 naked-eye stars)

## Goal

Module 6 of docs/didactic-lab-spec.md on the shared lab engine: question → prediction → reveal → explore, with the frame switch, slow motion and a per-scene link. It must make an enthusiast say "I finally get it".

## Scope

**IN:**
- Page /lab/starflight/ (and /pt/, /es/) on the lab engine, listed on the trail page
- Scene: a first-person flight through a real star field (Hipparcos/HYG subset, ~9,000 naked-eye stars)
- Shows: aberration: stars bunch ahead into a "tunnel"
- Shows: Doppler: ahead blue, behind red, out of the visible range
- Shows: beaming: ahead much brighter (D⁴), behind almost gone; each effect with its own on/off toggle; "known scene" with a famous constellation
- Controls: speed, effect toggles, view direction, known-scene mode
- Prediction: e.g. "At 90% of c, where do the stars appear?"
- "Why?" drawer (Simple / Curious / Math): Simple: three effects, one cause; Curious: what astronauts would really see; Math: aberration, Doppler factor and D⁴
- Text description of the animation (screen readers) and reduce-motion still frames
- Strings in en/pt/es (Claude drafts pt/es; owner reviews in the delivery launch SPEC)
- Three.js via react-three-fiber with a shader for the three effects; Canvas 2D fallback reusing the existing aberration/Doppler code
- Automatic star-count reduction below 60 fps
- Catalogue subset generated at build time (licence recorded in the About sources)

**OUT:**
- Owner review of the texts and the usability check (delivery launch SPEC)
- Rotating frames / acceleration

## Invariants

- ALWAYS every scene is a pure function scene(t, params, frame) driven by the shared simulation clock (lab-engine); the two frames come from the Lorentz transformation, never hand-tuned
- ALWAYS every number shown comes from web/physics (kinematics/special), never a literal
- NEVER a user-facing string outside the locale JSON files (P-3); en, pt and es in parity
- ALWAYS the whole scene state is in the URL; NEVER a cookie (P-5)

## Implementation

Scene module `web/src/lab/starflight/` (pure scene functions + presets + URL codec, unit-tested) and an island in `web/src/components/lab/`, both on the lab-engine primitives. Prediction options and answers from the module's message keys.

### Data model

| Entity | Fields / change |
|---|---|
| `starflight` URL state | module params, step (question/predict/reveal/explore), frame, playback rate |

## Risks

- Mid-range Android under 60 fps — mitigation: SVG with few nodes, transforms only, measure with the fps e2e harness (tests/fps.spec.ts)
- Texts over two sentences per screen in pt/es — mitigation: 360 px no-overflow e2e in all three locales

## Success signals

- Visitors who reach the reveal step of module 6 keep exploring (frame switch or slider used) instead of leaving.

## Acceptance criteria

- [ ] The scene, prediction flow and frame switch match the spec's numbers in both frames | verify: `cd web && npx playwright test lab --grep starflight-scene`
- [ ] Every state of module 6 round-trips through the URL and a shared link reopens the same scene and step | verify: `cd web && npx playwright test lab --grep starflight-url`
- [ ] Why? with three depths, text description, reduce-motion, no serious axe violations and no horizontal scroll at 360 px in en/pt/es | verify: `cd web && npx playwright test lab --grep starflight-a11y`
- [ ] Full suites and lint stay green | verify: `cd web && npm test && npm run lint && npx playwright test`
