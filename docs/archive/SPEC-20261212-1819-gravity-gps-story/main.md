# SPEC-20261212-1819: gravity gps story

**Status:** done
**Size:** M
**Owner:** @aliothbl
**Created:** 2026-12-12 18:19
**Activated:** 2026-12-12 20:24
**Completed:** 2026-12-12 20:30
**Paused at:** —
**Final commit:** `f9bd7ce`
**Keywords:** gps, satellite, drift, relativity-correction, toggle, map, microseconds
**Features:** web/scenarios
**Branch:** feat/gravity-gps-story
**Program:** relativity-playground
**Workspace:** —
**Origin:** product spec `docs/product-spec.md` § Phase 2: Gravity Clocks. User, 2026-12-12 18:19: "pode criar as SPECs da Fase 2"
**Summary:** GPS mini-scenario on the Gravity Clocks page. It splits the satellite clock drift into +45.7 µs/day from gravity and −7.2 µs/day from speed (net +38.5), and a "turn off relativity correction" toggle shows the position drifting about 11.5 km per day.

## Goal

GPS is the everyday proof that relativity matters. It is the real-world hook the product spec asks for in Phase 2.

## Scope

**IN:**
- A GPS panel (entered from the GPS orbit place, or a "GPS story" link) with a three-bar breakdown: gravity (faster), speed (slower), net. All values come from `gpsDrift()`.
- A "Turn off relativity correction" toggle and a day slider (0–7 days). The position error grows by net × c per day (about 11.5 km/day), drawn as a dot drifting away from "you are here" on a simple inline SVG map with a scale bar. There are no map tiles and no external requests (P-5).
- The wording says the real system corrects the satellite clocks before launch (the clock is set to tick slower), so the toggle is a "what if".
- URL state additive (`gps=1`, `gd=<days>`, `off=1`).

**OUT:**
- Real orbital geometry, satellite constellations, Sagnac and ionosphere effects

## Invariants

- ALWAYS the breakdown sums to the net (same function, no separate rounding)
- NEVER an external map/tile request (P-5)

## Implementation

`src/scenarios/gravity/gps.ts` (pure: bars, error at day n) + `components/gravity/GpsStory.tsx` (SVG, Motion for the drift with reduced motion respected).

### Data model

| Entity | Fields / change |
|---|---|
| `GravityState` | adds `gps {open, days, correctionOff}`; URL `gps`, `gd`, `off` |

## Risks

- Readers may think GPS is wrong today — mitigation: the panel states that the correction is built in and the toggle is hypothetical.

## Success signals

- The GPS panel is the most shared Gravity Clocks state (analytics, when enabled).

## Acceptance criteria

- [x] The panel shows +45.7, −7.2 and +38.5 µs/day (within 0.1 of `gpsDrift()`) and the bars sum to the net (2026-12-12 20:29, commit `05cbd1f`, verify: exit 0) | verify: `cd web && npx playwright test gravity --grep gps-breakdown`
- [x] With the correction off, the error after 1 day reads about 11.5 km and grows linearly with the day slider (2026-12-12 20:29, commit `05cbd1f`, verify: exit 0) | verify: `cd web && npx playwright test gravity --grep gps-drift`
- [x] No request leaves the origin on the GPS panel (2026-12-12 20:29, commit `05cbd1f`, verify: exit 0) | verify: `cd web && npx playwright test gravity --grep gps-offline`
