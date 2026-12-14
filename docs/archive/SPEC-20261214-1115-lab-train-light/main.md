# SPEC-20261214-1115: lab train light

**Status:** done
**Size:** M
**Owner:** @aliothbl
**Created:** 2026-12-14 11:15
**Activated:** 2026-12-14 15:21
**Completed:** 2026-12-14 15:36
**Paused at:** —
**Final commit:** `b9ce19e`
**Keywords:** lab, module-1, train-light, predict-reveal, frame-switch
**Features:** web/scenarios, web/i18n
**Branch:** feat/lab-train-light
**Program:** didactic-lab
**Workspace:** —
**Origin:** User 2026-12-14 11:13 pasted "Fase 3 — Laboratório didático" (recorded as docs/didactic-lab-spec.md); 11:14 chose deliveries 3A 1-2 · 3B 3-5 · 3C 6-7, Spanish alongside with owner review, clean science-book style, owner reviews for now
**Summary:** Lab module 1, Train and light: a train passes a platform; on the train someone throws a ball forward and someone switches on a flashlight; a platform radar measures both speeds

## Goal

Module 1 of docs/didactic-lab-spec.md on the shared lab engine: question → prediction → reveal → explore, with the frame switch, slow motion and a per-scene link. It must make an enthusiast say "I finally get it".

## Scope

**IN:**
- Page /lab/train-light/ (and /pt/, /es/) on the lab engine, listed on the trail page
- Scene: a train passes a platform; on the train someone throws a ball forward and someone switches on a flashlight; a platform radar measures both speeds
- Shows: low speeds: Newton's sum works (300 + 100 km/h ≈ 400 km/h); high speeds: 0.8c ⊕ 0.5c = 92.9% of c, not 130%
- Shows: light: the radar always shows c; side-by-side "Newton would say" vs "what is measured"
- Shows: small chart of measured ball speed vs train speed with Newton's line and the real curve that never passes c
- Controls: train speed 0–99% c with stops (bullet train, 10%, 50%, 80%, 99%), ball speed relative to the train 0–99% c, frame train/platform
- Prediction: "The train moves at 80% of c. What speed does the platform measure for the flashlight?" — 180% / 100% / 20% of c
- "Why?" drawer (Simple / Curious / Math): Simple: light does not add to the train, so time and space must adjust (next modules); Curious: Michelson–Morley (1887); Math: velocity addition with the user's numbers
- Text description of the animation (screen readers) and reduce-motion still frames
- Strings in en/pt/es (Claude drafts pt/es; owner reviews in the delivery launch SPEC)

**OUT:**
- Owner review of the texts and the usability check (delivery launch SPEC)

## Invariants

- ALWAYS every scene is a pure function scene(t, params, frame) driven by the shared simulation clock (lab-engine); the two frames come from the Lorentz transformation, never hand-tuned
- ALWAYS every number shown comes from web/physics (kinematics/special), never a literal
- NEVER a user-facing string outside the locale JSON files (P-3); en, pt and es in parity
- ALWAYS the whole scene state is in the URL; NEVER a cookie (P-5)

## Implementation

Scene module `web/src/lab/train-light/` (pure scene functions + presets + URL codec, unit-tested) and an island in `web/src/components/lab/`, both on the lab-engine primitives. Prediction options and answers from the module's message keys.

### Data model

| Entity | Fields / change |
|---|---|
| `train-light` URL state | module params, step (question/predict/reveal/explore), frame, playback rate |

## Risks

- Mid-range Android under 60 fps — mitigation: SVG with few nodes, transforms only, measure with the fps e2e harness (tests/fps.spec.ts)
- Texts over two sentences per screen in pt/es — mitigation: 360 px no-overflow e2e in all three locales

## Success signals

- Visitors who reach the reveal step of module 1 keep exploring (frame switch or slider used) instead of leaving.

## Acceptance criteria

- [x] The scene, prediction flow and frame switch match the spec's numbers in both frames (2026-12-14 15:31, commit `b9ce19e`, verify: exit 0) | verify: `cd web && npx playwright test lab --grep train-light-scene`
- [x] Every state of module 1 round-trips through the URL and a shared link reopens the same scene and step (2026-12-14 15:31, commit `b9ce19e`, verify: exit 0) | verify: `cd web && npx playwright test lab --grep train-light-url`
- [x] Why? with three depths, text description, reduce-motion, no serious axe violations and no horizontal scroll at 360 px in en/pt/es (2026-12-14 15:31, commit `b9ce19e`, verify: exit 0) | verify: `cd web && npx playwright test lab --grep train-light-a11y`
- [x] Full suites and lint stay green (2026-12-14 15:32, commit `b9ce19e`, verify: exit 0) | verify: `cd web && npm test && npm run lint && npx playwright test`
