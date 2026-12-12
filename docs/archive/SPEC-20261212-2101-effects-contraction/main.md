# SPEC-20261212-2101: effects contraction

**Status:** done
**Size:** M
**Owner:** @aliothbl
**Created:** 2026-12-12 21:01
**Activated:** 2026-12-12 22:13
**Completed:** 2026-12-12 22:33
**Paused at:** —
**Final commit:** `ae8b701`
**Keywords:** length-contraction, ruler, see-it, space-trip, svg, motion, reduced-motion, fps
**Features:** web/scenarios
**Branch:** feat/effects-contraction
**Program:** relativity-playground
**Workspace:** —
**Origin:** product spec `docs/product-spec.md` § Phase 3: Seeing Relativity. User, 2026-12-12 20:59: "Fase 3"
**Summary:** A "See it" panel in Space Trip with its first visual: the ship and the distance to the star shrink along the direction of motion, with a ruler ("4.24 light-years becomes 0.60 light-years for you").

## Goal

Phase 3 makes the effects visible. Length contraction answers "how did the traveler get there so fast?": in the ship's frame the trip is shorter. This SPEC also builds the "See it" panel that hosts every Phase 3 visual and reuses the Space Trip speed slider (one state).

## Scope

**IN:**
- A "See it" section in Space Trip, below the results: Radix Tabs, one tab per visual (this SPEC adds "Shorter trip"; the other SPECs add theirs). The active tab is stored in the URL (`see=`) with `replaceState`, like the rest of the scenario state.
- The contraction visual (SVG): Earth on the left, the chosen destination on the right, a ruler between them. As speed rises, the ruler and the ship shrink along the direction of motion (horizontal axis only), with the label "4.24 light-years becomes 0.60 light-years for you" built from `contractedLength`. A faint outline shows the rest length.
- A one-sentence caption and a Why? drawer (shared `Drawer` + `MathSteps`, three depths like Space Trip) with the formula L = L₀/γ and the numbers for the current speed.
- Motion animates the shrink when the slider moves; reduced motion jumps to the end state.
- A frame-rate harness for Playwright (`tests/fps.ts`): CDP CPU throttling ×4 as a stand-in for a mid-range Android phone, frame times collected with `requestAnimationFrame`. The other visual SPECs reuse it.

**OUT:**
- The visual appearance of fast objects (Terrell rotation): the ruler shows the measured length, not a photograph
- Doppler and aberration (their own SPECs)

## Invariants

- ALWAYS the visual reads the same `gap` as the slider (single state; no second speed control)
- ALWAYS the label's numbers come from `src/physics` (P-2)
- NEVER layout shift in the results card when the panel appears (the panel sits below it)

## Implementation

`scenarios/effects/contraction.ts` (pure: scale factor, label parts, pixel lengths at 360 px; Vitest) and `components/effects/SeeIt.tsx` (tabs host) + `ContractionView.tsx`. Strings go through Paraglide; numbers through the existing formatters in `labels.ts`. At 99.9999% the ruler is ~0.1% of its rest length: a minimum drawn width plus the numeric label keep it readable.

### Data model

| Entity | Fields / change |
|---|---|
| `ScenarioState` | `see: "contraction" \| …` (URL `see`, default `contraction`, unknown values fall back) |

## Risks

- People read contraction as "the ship gets squashed" — mitigation: caption and Why? say every length along the motion shrinks for the traveler, and the traveler notices nothing on board.
- A throttled desktop CPU is not a real phone — mitigation: the harness is the CI gate; the product spec's real-phone check is reported to the user at the end of Phase 3.

## Success signals

- Users open the "See it" panel and move the slider while it is open (the slider minimum gap is reached with `see=` in shared URLs).

## Acceptance criteria

- [x] The "See it" panel shows the contraction visual; moving the slider updates the ruler label (4.24 ly at 99% reads 0.60 ly) and `see=` round-trips through the URL (2026-12-12 22:26, commit `ce74d0d`, verify: exit 0) | verify: `cd web && npx playwright test space-trip --grep see-contraction`
- [x] Pure contraction mapping: monotonic in speed, rest length at 0, minimum drawn width respected at 99.9999% (2026-12-12 22:26, commit `ce74d0d`, verify: exit 0) | verify: `cd web && npx vitest run src/scenarios/effects/contraction`
- [x] The visual has a one-sentence caption and a Why? drawer with three depths; axe reports no violations with the drawer open (2026-12-12 22:26, commit `ce74d0d`, verify: exit 0) | verify: `cd web && npx playwright test space-trip --grep see-contraction-why`
- [x] The shrink animation holds ≥ 55 fps median under ×4 CPU throttling, and reduced motion shows the end state with no animation (2026-12-12 22:26, commit `ce74d0d`, verify: exit 0) | verify: `cd web && npx playwright test fps --grep contraction`
