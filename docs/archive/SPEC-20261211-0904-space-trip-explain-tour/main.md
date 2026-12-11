# SPEC-20261211-0904: space trip explain tour

**Status:** done
**Size:** M
**Owner:** @aliothbl
**Created:** 2026-12-11 09:04
**Activated:** 2026-12-11 19:10
**Completed:** 2026-12-11 19:24
**Paused at:** —
**Final commit:** `1674682`
**Keywords:** why-drawer, explanation, katex, light-clock, guided-tour, fun-facts, onboarding
**Features:** web/scenarios
**Branch:** feat/space-trip-explain-tour
**Program:** relativity-playground
**Workspace:** —
**Origin:** product spec `docs/product-spec.md` § Phase 1 (2026-12-11)
**Summary:** The explain-it layer for Space Trip: a Why? drawer with Simple, Curious and Math depths (KaTeX with the user's own numbers), the 5-step guided tour and the fun facts strip.

## Goal

Make the result understandable to someone with no physics background, keeping "play first, formula second": the explanation is one tap away and the tour teaches the twin paradox in five steps.

## Scope

**IN:**
- Why? drawer (Radix) on the results card with three tabs: **Simple** (1–2 sentences), **Curious** (light-clock SVG diagram, why nobody feels it on board, the constant-speed/instant-acceleration assumption), **Math** (γ, t_Earth, t_traveler with the user's numbers substituted step by step, rendered with KaTeX, numbers via Intl)
- Guided tour "Start here", 5 steps: Mars → Proxima at 50% → 99% → twin paradox → try your own; offered on first visit, dismissal remembered in localStorage only
- Fun facts strip: ISS astronauts (≈0.005 s per 6 months), cosmic-ray muons, each with a source link

**OUT:**
- Physics review of the texts by a teacher or student (open question in the product spec)
- Gravity explanations (Phase 2)

## Invariants

- ALWAYS the Math tab shows the same numbers as the results card (one source: the physics module)
- NEVER store tour state anywhere but the browser (P-5)

## Implementation

Explanation content in en.json with params; KaTeX loaded lazily when the drawer opens to keep first load small (P-6).

### Data model

| Entity | Fields / change |
|---|---|
| localStorage | `tourDone: boolean` |

## Risks

- KaTeX weight hurts the 2 s budget — mitigation: lazy import on drawer open.

## Success signals

- Testers can explain the twin result in their own words after the tour (feeds the phase1-launch usability check).

## Acceptance criteria

- [x] The Math tab's substituted values equal the results card values for the same scenario (2026-12-11 19:23, commit `54b3bb2`, verify: exit 0) | verify: `cd web && npx playwright test explain --grep math-matches`
- [x] The tour runs all 5 steps and ends in "try your own"; dismissing it keeps it closed after reload (2026-12-11 19:24, commit `54b3bb2`, verify: exit 0) | verify: `cd web && npx playwright test tour`
- [x] KaTeX is not in the initial page bundle (2026-12-11 19:24, commit `54b3bb2`, verify: exit 0) | verify: `cd web && npm run build && ! grep -l katex dist/en/index.html`
- [x] Drawer is keyboard-operable (focus trap, Esc closes) (2026-12-11 19:24, commit `54b3bb2`, verify: exit 0) | verify: `cd web && npx playwright test explain --grep keyboard`
