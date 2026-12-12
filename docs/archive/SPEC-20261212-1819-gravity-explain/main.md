# SPEC-20261212-1819: gravity explain

**Status:** done
**Size:** M
**Owner:** @aliothbl
**Created:** 2026-12-12 18:19
**Activated:** 2026-12-12 20:04
**Completed:** 2026-12-12 20:15
**Paused at:** —
**Final commit:** `99f6228`
**Keywords:** why, drawer, explain, katex, gravity, simple, curious, math, fun-facts
**Features:** web/scenarios
**Branch:** feat/gravity-explain
**Program:** relativity-playground
**Workspace:** —
**Origin:** product spec `docs/product-spec.md` § Phase 2: Gravity Clocks. User, 2026-12-12 18:19: "pode criar as SPECs da Fase 2"
**Summary:** Why? drawer for Gravity Clocks at all three depths (Simple, Curious, Math with KaTeX and the card's own numbers), plus gravity fun facts.

## Goal

The product spec's Phase 2 "done when" asks for a Why? drawer covering gravity at all three depths. It is what turns the numbers into understanding.

## Scope

**IN:**
- `ExplainDrawer` reuse (Radix Dialog + Tabs) with gravity content:
  - Simple: one sentence with the card's numbers.
  - Curious: why clocks run slower deeper in gravity (light climbing out, the equivalence principle in one picture), why nobody there feels it, and for orbits why speed and gravity compete.
  - Math: √(1 − r_s/r) and the weak-field sum, built from the same formatters as the card (as `explain.ts` does for Space Trip).
- 2 gravity fun facts with sources: GPS, and clocks on a mountain vs the valley (optical clocks, 33 cm height difference).
- en.json strings.

**OUT:**
- Translations (Phase 4)
- A gravity tour (not in the Phase 2 list; can be a later SPEC if the testers ask for it)

## Invariants

- ALWAYS the Math tab's numbers come from the same formatters as the results card
- ALWAYS KaTeX lazy-loaded (P-6)

## Implementation

`scenarios/gravity/explain.ts` (TeX builders, Vitest snapshot of strings) + reuse `ExplainDrawer`, `MathSteps` and `katex.ts`.

### Data model

| Entity | Fields / change |
|---|---|
| — | no data change |

## Risks

- Physics wording errors — mitigation: the product spec's open question about a physics reviewer; the texts are kept short and sourced.

## Success signals

- Testers of Gravity Clocks can explain why the GPS clock runs fast (a future usability check).

## Acceptance criteria

- [x] The drawer opens from the results card, has the Simple/Curious/Math tabs for every place, and the Math tab shows the card's numbers (2026-12-12 20:14, commit `59c0b37`, verify: exit 0) | verify: `cd web && npx playwright test gravity --grep explain`
- [x] The drawer is accessible: focus trap, Esc closes, focus returns, no axe violations (2026-12-12 20:14, commit `59c0b37`, verify: exit 0) | verify: `cd web && npx playwright test gravity --grep explain-a11y`
