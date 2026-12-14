# SPEC-20261214-1115: lab light clock

**Status:** done
**Size:** M
**Owner:** @aliothbl
**Created:** 2026-12-14 11:15
**Activated:** 2026-12-14 16:17
**Completed:** 2026-12-14 16:44
**Paused at:** —
**Final commit:** `4b4fbcd`
**Keywords:** lab, module-2, light-clock, predict-reveal, frame-switch
**Features:** web/scenarios, web/i18n
**Branch:** feat/lab-light-clock
**Program:** didactic-lab
**Workspace:** —
**Origin:** User 2026-12-14 11:13 pasted "Fase 3 — Laboratório didático" (recorded as docs/didactic-lab-spec.md); 11:14 chose deliveries 3A 1-2 · 3B 3-5 · 3C 6-7, Spanish alongside with owner review, clean science-book style, owner reviews for now
**Summary:** Lab module 2, Light clock: two mirrors with a photon bouncing between them, one clock on the train and an identical one on the platform; each round trip is a tick

## Goal

Module 2 of docs/didactic-lab-spec.md on the shared lab engine: question → prediction → reveal → explore, with the frame switch, slow motion and a per-scene link. It must make an enthusiast say "I finally get it".

## Scope

**IN:**
- Page /lab/light-clock/ (and /pt/, /es/) on the lab engine, listed on the trail page
- Scene: two mirrors with a photon bouncing between them, one clock on the train and an identical one on the platform; each round trip is a tick
- Shows: from the train the photon goes straight up and down; from the platform the train clock's photon zigzags, a longer path
- Shows: a right triangle on the zigzag and the formula built step by step: legs ct₀ and vt, hypotenuse ct, then t = γ t₀
- Shows: tick counters of both clocks side by side and the live γ (v = 0.6c → 4 train ticks per 5 platform ticks)
- Controls: train speed, distance between the mirrors (result independent of it), frame, slow motion
- Prediction: e.g. "Which clock ticks slower, seen from the platform?"
- "Why?" drawer (Simple / Curious / Math): Simple: a longer path at the same light speed means a slower tick; Curious: muons reaching the ground; Math: Pythagoras → t = γ t₀ with the user's numbers
- Text description of the animation (screen readers) and reduce-motion still frames
- Strings in en/pt/es (Claude drafts pt/es; owner reviews in the delivery launch SPEC)
- Bridge button "Now use this on a trip" → /space-trip/ with the same speed (existing URL codec)

**OUT:**
- Owner review of the texts and the usability check (delivery launch SPEC)

## Invariants

- ALWAYS every scene is a pure function scene(t, params, frame) driven by the shared simulation clock (lab-engine); the two frames come from the Lorentz transformation, never hand-tuned
- ALWAYS every number shown comes from web/physics (kinematics/special), never a literal
- NEVER a user-facing string outside the locale JSON files (P-3); en, pt and es in parity
- ALWAYS the whole scene state is in the URL; NEVER a cookie (P-5)

## Implementation

Scene module `web/src/lab/light-clock/` (pure scene functions + presets + URL codec, unit-tested) and an island in `web/src/components/lab/`, both on the lab-engine primitives. Prediction options and answers from the module's message keys.

### Data model

| Entity | Fields / change |
|---|---|
| `light-clock` URL state | module params, step (question/predict/reveal/explore), frame, playback rate |

## Risks

- Mid-range Android under 60 fps — mitigation: SVG with few nodes, transforms only, measure with the fps e2e harness (tests/fps.spec.ts)
- Texts over two sentences per screen in pt/es — mitigation: 360 px no-overflow e2e in all three locales

## Success signals

- Visitors who reach the reveal step of module 2 keep exploring (frame switch or slider used) instead of leaving.

## Acceptance criteria

- [x] The scene, prediction flow and frame switch match the spec's numbers in both frames (2026-12-14 16:28, commit `4b4fbcd`, verify: exit 0) | verify: `cd web && npx playwright test lab --grep light-clock-scene`
- [x] Every state of module 2 round-trips through the URL and a shared link reopens the same scene and step (2026-12-14 16:28, commit `4b4fbcd`, verify: exit 0) | verify: `cd web && npx playwright test lab --grep light-clock-url`
- [x] Why? with three depths, text description, reduce-motion, no serious axe violations and no horizontal scroll at 360 px in en/pt/es (2026-12-14 16:29, commit `4b4fbcd`, verify: exit 0) | verify: `cd web && npx playwright test lab --grep light-clock-a11y`
- [x] Full suites and lint stay green (2026-12-14 16:39, commit `4b4fbcd`, verify: exit 0) | verify: `cd web && npm test && npm run lint && npx playwright test`
