# SPEC-20261211-0904: space trip scenario

**Status:** done
**Size:** L
**Owner:** @aliothbl
**Created:** 2026-12-11 09:04
**Activated:** 2026-12-11 15:06
**Completed:** 2026-12-11 16:59
**Paused at:** —
**Final commit:** `46ee368`
**Keywords:** space-trip, time-dilation, slider, destinations, clocks, animation, results-card, twin-mode, url-state
**Features:** web/scenarios
**Branch:** feat/space-trip-scenario
**Program:** relativity-playground
**Workspace:** —
**Origin:** product spec `docs/product-spec.md` § Phase 1 (2026-12-11)
**Summary:** The Space Trip scenario: destination presets or custom distance, speed slider to 99.9999% of c with labelled stops, one-way or round trip, Launch animation with Earth and Traveler clocks, results card, twin mode and full state in the URL.
**TechSpec:** techspec.md (2026-12-11 15:10)
**Tasks:** tasks.md (2026-12-11 15:16)

## Goal

Deliver Phase 1's core experience: pick a destination and a speed and watch two clocks drift apart, with results in exact numbers and in human terms (P-1, P-4).

## Scope

**IN:**
- Destination presets (Moon, Mars, Sun, Proxima Centauri, Galactic Center, Andromeda) and custom distance in ly or km
- Speed slider 0%–99.9999% of c storing the gap (P-7), labelled stops: fastest car, Parker Solar Probe, 50%, 90%, 99%, 99.99%
- One-way / round-trip toggle; Launch: short ship animation with "Earth" and "Traveler" clocks side by side (Motion + SVG)
- Results card: Earth time, traveler time, difference, γ, plus a relatable comparison (e.g. birthdays skipped)
- Twin mode on round trips: both ages (default 20), "You are X, your twin is Y", simple avatars aged accordingly
- Full scenario state encoded in the URL and restored on load
- `prefers-reduced-motion` honoured; all text from en.json; Playwright scenario tests

**OUT:**
- Why? drawer, guided tour, fun facts (space-trip-explain-tour)
- Share button, OG image, donate on the card (site-share-donate-pwa)
- 1 g constant-acceleration ship (open question in the product spec; not in this SPEC unless decided)

## Invariants

- ALWAYS compute through `web/src/physics/`; NEVER inline a formula in UI code
- ALWAYS the same inputs → same URL → same results (P-4)

## Implementation

One React island owning scenario state; a pure `encode/decode` pair maps state ↔ URL query (versioned key `v=1`). The slider maps position → gap on a log scale near c so 99.9999% is reachable by touch. Size L: detail in techspec.md via the sdd pipeline.

### Data model

| Entity | Fields / change |
|---|---|
| ScenarioState | destination (preset id or custom value+unit), gap, roundTrip, twinAges {you, twin} |

## Risks

- Very long Earth times (Andromeda) overflow the clock UI — mitigation: unit auto-scaling (s → years → millions of years) through Intl.
- Slider precision on touch near c — mitigation: log-scale mapping plus labelled stops.

## Success signals

- A first-time visitor reaches a twin result without instructions and can share the exact state by copying the URL.

## Acceptance criteria

- [x] Proxima, 4.24 ly, 99%, one way shows Earth ≈ 4.28 y and traveler ≈ 0.60 y (2026-12-11 16:58, commit `46ee368`, verify: exit 0) | verify: `cd web && npx playwright test space-trip --grep proxima`
- [x] The slider reaches 99.9999% and the shown γ matches the vector value (2026-12-11 16:59, commit `46ee368`, verify: exit 0) | verify: `cd web && npx playwright test space-trip --grep near-c`
- [x] Loading a scenario URL restores every input and the same results (2026-12-11 16:59, commit `46ee368`, verify: exit 0) | verify: `cd web && npx playwright test space-trip --grep url-state`
- [x] Twin mode shows both ages (default 20) and aged avatars after a round trip (2026-12-11 16:59, commit `46ee368`, verify: exit 0) | verify: `cd web && npx playwright test space-trip --grep twin`
- [x] At 360×740 there is no horizontal scroll and axe finds no serious or critical violation (2026-12-11 16:59, commit `46ee368`, verify: exit 0) | verify: `cd web && npx playwright test space-trip --grep a11y`
- [x] With reduced motion the results appear without the animation (2026-12-11 16:59, commit `46ee368`, verify: exit 0) | verify: `cd web && npx playwright test space-trip --grep reduced-motion`
