# SPEC-20261214-1115: lab 3a launch

**Status:** done
**Size:** M
**Owner:** @aliothbl
**Created:** 2026-12-14 11:15
**Activated:** 2026-12-14 16:58
**Completed:** 2026-12-14 17:55
**Paused at:** 2026-12-14 17:41 — merge PR #52 to production so criterion 5 (shared links on production) can be verified; resume on close/lab-3a-launch
**Resumed at:** 2026-12-14 17:54
**Final commit:** `11c2996`
**Keywords:** lab, delivery-3A, launch, review, fps, usability
**Features:** web/scenarios, web/i18n
**Branch:** close/lab-3a-launch
**Program:** didactic-lab
**Workspace:** —
**Origin:** User 2026-12-14 11:13 pasted "Fase 3 — Laboratório didático" (recorded as docs/didactic-lab-spec.md); 11:14 chose deliveries 3A 1-2 · 3B 3-5 · 3C 6-7, Spanish alongside with owner review, clean science-book style, owner reviews for now
**Summary:** Ship delivery 3A of the Didactic Lab (modules 1 Train and light and 2 Light clock, plus the trail page): owner physics/text review in en/pt/es, 60 fps, owner usability approval, shared links.

## Goal

The "Done when" gate of docs/didactic-lab-spec.md for delivery 3A. Each delivery is complete and publishable alone; this SPEC is the sign-off.

## Scope

**IN:**
- Review kit (checklist per screen + en|pt|es sheet) for modules 1 Train and light and 2 Light clock, plus the trail page; owner reviews physics and texts (decision 2026-12-14: the owner, for now); fixes applied
- fps measurement on a mid-range Android profile (CPU throttling in the fps harness + owner's phone) and reduce-motion check
- Owner usability approval in place of 5 external testers (decision 2026-12-14, as in the Phase 1 launch)
- Modules of 3A linked from the trail page and the home page

**OUT:**
- An external physics reviewer (can join later)
- Teacher mode

## Invariants

- NEVER a delivery public before the owner signs off its checklist
- ALWAYS the reference cases of the delivery pass in Python and TypeScript

## Implementation

Same mechanics as i18n-pt-review / i18n-es: review kit in evidence/, owner sign-off quote, then the modules join the trail and home. Depends on: lab-train-light, lab-light-clock.

### Data model

| Entity | Fields / change |
|---|---|
—

## Risks

- Review finds physics or wording issues late — mitigation: the kit lists every screen; fixes go in batches with a log entry each

## Success signals

- Delivery 3A is live and the owner would show it in a classroom.

## Acceptance criteria

- [x] Every reference case of the delivery passes in Python and TypeScript (2026-12-14 17:21, commit `478ef50`, verify: exit 0) | verify: `cd python && uv run pytest -q tests/test_kinematics.py && cd ../web && npx vitest run src/physics/kinematics.test.ts`
- [x] 60 fps on the mid-range Android profile and reduce-motion works on every module of the delivery (2026-12-14 17:21, commit `478ef50`, verify: exit 0) | verify: `cd web && npx playwright test fps lab --grep "3A-fps|reduced-motion"`
- [x] The owner signed off physics and texts in en, pt and es for every screen of the delivery | evidence: manual @aliothbl (2026-12-14 17:40, commit `6f28d87`, evidence: manual @aliothbl 2026-12-14 17:39: "Aprovo física e textos em en/pt/es")
- [x] The owner approved usability (completes each module and can explain the result) | evidence: manual @aliothbl (2026-12-14 17:41, commit `6f28d87`, evidence: manual @aliothbl 2026-12-14 17:41: "Aprovo a usabilidade")
- [x] Every scene of the delivery opens correctly from a shared link on production (2026-12-14 17:54, commit `11c2996`, verify: exit 0) | verify: `cd web && BASE_URL=https://relativityplayground.com npx playwright test lab --grep url`
