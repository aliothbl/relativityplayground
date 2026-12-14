# SPEC-20261214-1115: lab simultaneity

**Status:** done
**Size:** M
**Owner:** @aliothbl
**Created:** 2026-12-14 11:15
**Activated:** 2026-12-14 19:37
**Completed:** 2026-12-14 20:44
**Paused at:** —
**Final commit:** `6b1f393`
**Keywords:** lab, module-3, simultaneity, predict-reveal, frame-switch
**Features:** web/scenarios, web/i18n
**Branch:** feat/lab-simultaneity
**Program:** didactic-lab
**Workspace:** —
**Origin:** User 2026-12-14 11:13 pasted "Fase 3 — Laboratório didático" (recorded as docs/didactic-lab-spec.md); 11:14 chose deliveries 3A 1-2 · 3B 3-5 · 3C 6-7, Spanish alongside with owner review, clean science-book style, owner reviews for now
**Summary:** Lab module 3, Simultaneity: two lightning bolts strike both ends of the train; one person mid-train and one mid-platform, aligned at the strikes

## Goal

Module 3 of docs/didactic-lab-spec.md on the shared lab engine: question → prediction → reveal → explore, with the frame switch, slow motion and a per-scene link. It must make an enthusiast say "I finally get it".

## Scope

**IN:**
- Page /lab/simultaneity/ (and /pt/, /es/) on the lab engine, reachable by direct link, noindex and not listed on the trail; lab-3b-launch lists it and lifts noindex (changed 2026-12-14 20:45 — owner: "Hidden until 3B (Recommended)", because the trail is public since 3A)
- Scene: two lightning bolts strike both ends of the train; one person mid-train and one mid-platform, aligned at the strikes
- Shows: from the platform both light fronts reach the platform person together
- Shows: the train person meets the front light first
- Shows: in the train frame the front strike really happened first; a timeline shows both events and Δt in each frame (400 m train at 0.5c → ≈ 0.67 µs)
- Controls: train speed, train length, frame, slow motion
- Prediction: "Who saw the strikes at the same time?" — only the platform / only the train / both
- "Why?" drawer (Simple / Curious / Math): Simple: "at the same time" depends on who is looking; Curious: why this resolves most paradoxes; Math: t′ = γ(t − vx/c²) with the user's numbers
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

Scene module `web/src/lab/simultaneity/` (pure scene functions + presets + URL codec, unit-tested) and an island in `web/src/components/lab/`, both on the lab-engine primitives. Prediction options and answers from the module's message keys.

### Data model

| Entity | Fields / change |
|---|---|
| `simultaneity` URL state | module params, step (question/predict/reveal/explore), frame, playback rate |

## Risks

- Mid-range Android under 60 fps — mitigation: SVG with few nodes, transforms only, measure with the fps e2e harness (tests/fps.spec.ts)
- Texts over two sentences per screen in pt/es — mitigation: 360 px no-overflow e2e in all three locales

## Success signals

- Visitors who reach the reveal step of module 3 keep exploring (frame switch or slider used) instead of leaving.

## Acceptance criteria

- [x] The scene, prediction flow and frame switch match the spec's numbers in both frames (2026-12-14 20:42, commit `6b1f393`, verify: exit 0) | verify: `cd web && npx playwright test lab --grep simultaneity-scene`
- [x] Every state of module 3 round-trips through the URL and a shared link reopens the same scene and step (2026-12-14 20:42, commit `6b1f393`, verify: exit 0) | verify: `cd web && npx playwright test lab --grep simultaneity-url`
- [x] Why? with three depths, text description, reduce-motion, no serious axe violations and no horizontal scroll at 360 px in en/pt/es (2026-12-14 20:42, commit `6b1f393`, verify: exit 0) | verify: `cd web && npx playwright test lab --grep simultaneity-a11y`
- [x] Full suites and lint stay green (2026-12-14 20:44, commit `6b1f393`, verify: exit 0) | verify: `cd web && npm test && npm run lint && npx playwright test`
