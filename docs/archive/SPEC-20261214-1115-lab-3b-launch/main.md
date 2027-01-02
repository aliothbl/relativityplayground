# SPEC-20261214-1115: lab 3b launch

**Status:** done
**Size:** M
**Owner:** @aliothbl
**Created:** 2026-12-14 11:15
**Activated:** 2026-12-15 19:51
**Completed:** 2027-01-02 13:02
**Paused at:** 2027-01-02 11:36 — merge to production; resume on close/lab-3b-launch
**Resumed at:** 2027-01-02 13:01
**Final commit:** `04d1d4a`
**Keywords:** lab, delivery-3B, launch, review, fps, usability
**Features:** web/scenarios, web/i18n
**Branch:** close/lab-3b-launch
**Program:** didactic-lab
**Workspace:** —
**Origin:** User 2026-12-14 11:13 pasted "Fase 3 — Laboratório didático" (recorded as docs/didactic-lab-spec.md); 11:14 chose deliveries 3A 1-2 · 3B 3-5 · 3C 6-7, Spanish alongside with owner review, clean science-book style, owner reviews for now
**Summary:** Ship delivery 3B of the Didactic Lab (modules 3 Simultaneity, 4 Twin paradox live and 5 Minkowski): owner physics/text review in en/pt/es, 60 fps, owner usability approval, shared links.

## Goal

The "Done when" gate of docs/didactic-lab-spec.md for delivery 3B. Each delivery is complete and publishable alone; this SPEC is the sign-off.

## Scope

**IN:**
- Review kit (checklist per screen + en|pt|es sheet) for modules 3 Simultaneity, 4 Twin paradox live and 5 Minkowski; owner reviews physics and texts (decision 2026-12-14: the owner, for now); fixes applied
- fps measurement on a mid-range Android profile (CPU throttling in the fps harness + owner's phone) and reduce-motion check
- Owner usability approval in place of 5 external testers (decision 2026-12-14, as in the Phase 1 launch)
- Modules of 3B linked from the trail page and the home page

**OUT:**
- An external physics reviewer (can join later)
- Teacher mode

## Invariants

- NEVER a delivery public before the owner signs off its checklist
- ALWAYS the reference cases of the delivery pass in Python and TypeScript

## Implementation

Same mechanics as i18n-pt-review / i18n-es: review kit in evidence/, owner sign-off quote, then the modules join the trail and home. Depends on: lab-simultaneity, lab-twins-live, lab-minkowski.

### Data model

| Entity | Fields / change |
|---|---|
—

## Risks

- Review finds physics or wording issues late — mitigation: the kit lists every screen; fixes go in batches with a log entry each

## Success signals

- Delivery 3B is live and the owner would show it in a classroom.

## Acceptance criteria

- [x] Every reference case of the delivery passes in Python and TypeScript (2027-01-02 11:36, commit `2644e4d`, verify: exit 0) | verify: `cd python && uv run pytest -q tests/test_kinematics.py && cd ../web && npx vitest run src/physics/kinematics.test.ts`
- [x] 60 fps on the mid-range Android profile and reduce-motion works on every module of the delivery (2027-01-02 11:36, commit `2644e4d`, verify: exit 0) | verify: `cd web && npx playwright test fps lab --grep "3B-fps|reduced-motion"`
- [x] The owner signed off physics and texts in en, pt and es for every screen of the delivery | evidence: manual @aliothbl (2027-01-02 11:36, commit `2644e4d`, evidence: owner 2027-01-02: "aprovo a física, os textos e a usabilidade")
- [x] The owner approved usability (completes each module and can explain the result) | evidence: manual @aliothbl (2027-01-02 11:36, commit `2644e4d`, evidence: owner 2027-01-02: "aprovo a física, os textos e a usabilidade")
- [x] Every scene of the delivery opens correctly from a shared link on production (2027-01-02 11:36, commit `2644e4d`, verify: exit 0) | verify: `cd web && BASE_URL=https://relativityplayground.com npx playwright test lab --grep url`
