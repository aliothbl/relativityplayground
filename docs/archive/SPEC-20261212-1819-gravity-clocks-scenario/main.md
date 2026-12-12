# SPEC-20261212-1819: gravity clocks scenario

**Status:** done
**Size:** M
**Owner:** @aliothbl
**Created:** 2026-12-12 18:19
**Activated:** 2026-12-12 19:01
**Completed:** 2026-12-12 19:49
**Paused at:** —
**Final commit:** `5a172bb`
**Keywords:** gravity-clocks, scenario, places, black-hole, slider, duration, clocks, combined-mode, iss, gps, url-state
**Features:** web/scenarios
**Branch:** feat/gravity-clocks-scenario
**Program:** relativity-playground
**Workspace:** —
**Origin:** product spec `docs/product-spec.md` § Phase 2: Gravity Clocks. User, 2026-12-12 18:19: "pode criar as SPECs da Fase 2"
**Summary:** Gravity Clocks at `/<locale>/gravity-clocks/`: pick a place and how long you stay, and two clocks show "You, there" vs "Far away". It has a black-hole distance slider from 1.01× to 100× the horizon, and a combined speed + gravity mode for the ISS and GPS orbits.

## Goal

This is the second scenario: clocks slow down near heavy objects. It uses the same layout as Space Trip, so users already know the controls. It is the main deliverable of Phase 2.

## Scope

**IN:**
- Places: sea level, Everest summit (8,849 m), ISS orbit (about 420 km altitude), GPS orbit (26,560 km radius), surface of the Sun, white dwarf, neutron star, and near a black hole (10 M☉). Each place's mass, radius and distance come from `src/physics` constants or are documented in `presets.ts` with a source.
- Black hole: a log slider for the distance in multiples of r_s, from 1.01× to 100×. At the 1.01 end, a short note explains why the slider stops there (at the horizon a far-away observer sees the clock stop).
- Stay duration from 1 hour to 10 years (log slider with stops: 1 hour, 1 day, 1 year, 10 years).
- Two clocks, "You, there" and "Far away", reuse the Space Trip Launch animation pattern (Motion, lazy chunk, reduced motion lands on the end state).
- The results card shows the place, the duration, the time on each clock, the difference, and "your clock ticks N× slower" (or "N parts per billion slower" when N is close to 1).
- Combined mode (ISS, GPS) compares the orbit clock with a clock at sea level. The card shows the gravity effect, the speed effect and the net, so users see that they partly cancel (ISS: speed wins; GPS: gravity wins).
- URL state `v=1` via replaceState (place, distance, duration, combined), additive and fault-tolerant per field like Space Trip.
- Page: home link, `PAGE_IDS` entry (meta and OG image), en.json strings, Lighthouse URL added to `lighthouserc.json`.

**OUT:**
- The GPS story with the map drift (gravity-gps-story)
- The 2D black-hole view (gravity-black-hole-view)
- The Why? drawer and fun facts (gravity-explain)

## Invariants

- ALWAYS every number from `src/physics` (P-1/P-2); NEVER a formula in a component
- NEVER a clock shown at or inside the horizon: the slider minimum is 1.01 r_s
- NEVER a cookie; state only in the URL (replaceState) and localStorage

## Implementation

Mirror Space Trip's structure: `src/scenarios/gravity/{presets,state,scale,compute,labels}.ts` (pure, Vitest) and `src/components/gravity/{GravityClocks,PlacePicker,DistanceSlider,DurationSlider,ResultsCard,CombinedBreakdown}.tsx`. Reuse `Clock`, `formatDuration` and the Launch pattern. Durations use the same cancellation-free drift (`driftPerDay` scaled) so 1 hour at sea level reads in nanoseconds, not 0.

### Data model

| Entity | Fields / change |
|---|---|
| `GravityState` | `{ place, bhDistance (r/r_s), duration (s), combined }`, URL `v=1`: `p`, `bd`, `t`, `cm` |

## Risks

- Tiny effects (sea level vs far away, 1 hour ≈ 2.5 µs; sea level vs Everest, 1 hour ≈ 3.5 ns) can show as 0 or as unreadable notation — mitigation: drift computed from deficits; a parts-per-billion wording when the rate is within 1e-6 of 1, tested.
- The page adds weight — mitigation: no 3D here; the Lighthouse gate covers the new URL.

## Success signals

- Visitors move from Space Trip to Gravity Clocks and share links with black-hole distances (analytics, when enabled).

## Acceptance criteria

- [x] All 8 places compute through `src/physics`, and the URL round-trips every state (2026-12-12 19:46, commit `d442786`, verify: exit 0) | verify: `cd web && npx vitest run src/scenarios/gravity`
- [x] Black hole at 1.01 r_s shows a clock rate of 0.0995 and the slider cannot go below 1.01 (an explanation is shown) (2026-12-12 19:47, commit `d442786`, verify: exit 0) | verify: `cd web && npx playwright test gravity --grep horizon`
- [x] Combined mode shows the gravity, speed and net effects for the ISS and GPS, with the right signs (ISS net slower than sea level, GPS net faster) (2026-12-12 19:47, commit `d442786`, verify: exit 0) | verify: `cd web && npx playwright test gravity --grep combined`
- [x] 360 px: no horizontal scroll, no axe violations, keyboard-operable sliders (2026-12-12 19:47, commit `d442786`, verify: exit 0) | verify: `cd web && npx playwright test gravity --grep a11y`
- [x] Lighthouse mobile performance and accessibility ≥ 90 on `/en/gravity-clocks/` (2026-12-12 19:48, commit `d442786`, verify: exit 0) | verify: `cd web && npm run lighthouse`
