# SPEC-20261212-2101: effects spacetime diagram

**Status:** done
**Size:** M
**Owner:** @aliothbl
**Created:** 2026-12-12 21:01
**Activated:** 2026-12-13 08:03
**Completed:** 2026-12-13 08:16
**Paused at:** —
**Final commit:** `ec2b249`
**Keywords:** spacetime-diagram, minkowski, worldline, light-cone, twin-paradox, d3-scale, svg, curious, optional
**Features:** web/scenarios
**Branch:** feat/effects-spacetime-diagram
**Program:** relativity-playground
**Workspace:** —
**Origin:** product spec `docs/product-spec.md` § Phase 3: Seeing Relativity. User, 2026-12-12 20:59: "Fase 3"
**Summary:** Optional (product spec): a Minkowski spacetime diagram of the twin round trip in Space Trip's "See it" panel, with both worldlines, light cones and yearly ticks of each clock.

## Goal

For curious users, the geometric picture of the twin paradox: the stay-at-home twin's straight worldline is the longest proper time, and the traveler's bent one is shorter. The product spec marks this visual optional, at the "Curious" depth.

## Scope

**IN:**
- A "Diagram" tab in the "See it" panel, labelled as the Curious-level view: SVG built with `d3-scale`. Earth time goes up and distance to the right, with light-year/year units so light moves at 45°. It shows the Earth worldline (vertical), the traveler's out-and-back worldline (from `trip_times`/`twin_ages`), a light cone at departure, and tick marks every year of proper time on each worldline (fewer ticks on the traveler's).
- One-way trips draw only the outbound leg and say so.
- Tick density adapts (every 1, 5, 10… years) so ≤ 40 ticks per worldline; labels "Earth: 8.6 years", "Traveler: 1.2 years".
- A one-sentence caption and a Why? drawer (three depths) on proper time and why the straight path is the longest.

**OUT:**
- Accelerated (curved) worldlines; the turnaround is instant, as in Phase 1
- Simultaneity lines and frame switching (possible later)

## Invariants

- ALWAYS worldline end points equal the results card's Earth and traveler times (same `src/physics` calls)
- ALWAYS light at 45° (equal axis units)

## Implementation

`scenarios/effects/diagram.ts` (pure: worldline points, tick positions and step, axis extents; Vitest) and `components/effects/SpacetimeDiagram.tsx` (static SVG, no animation, so reduced motion needs nothing). `d3-scale` is added as a dependency (product spec, Libraries table).

### Data model

| Entity | Fields / change |
|---|---|
| `ScenarioState` | `see` gains `"diagram"` |

## Risks

- Diagrams intimidate beginners — mitigation: it is the last tab, labelled "Curious", and the caption reads in one sentence.
- At 99.9999% the traveler's worldline is nearly on the light cone and its ticks collapse — mitigation: tick step adapts and a minimum spacing hides overlapping labels.

## Success signals

- Some users open the Diagram tab on round trips (shared URLs with `see=diagram`).

## Acceptance criteria

- [x] The Diagram tab shows both worldlines and the light cone; the end labels match the results card for Proxima at 99% round trip; one-way trips show one leg (2026-12-13 08:15, commit `b2eb448`, verify: exit 0) | verify: `cd web && npx playwright test space-trip --grep see-diagram`
- [x] Pure diagram model: light at 45°, end points equal `twinAges`, ≤ 40 ticks per worldline at every preset and speed stop (2026-12-13 08:15, commit `b2eb448`, verify: exit 0) | verify: `cd web && npx vitest run src/scenarios/effects/diagram`
- [x] The visual has a one-sentence caption and a Why? drawer with three depths; axe reports no violations with the drawer open (2026-12-13 08:15, commit `b2eb448`, verify: exit 0) | verify: `cd web && npx playwright test space-trip --grep see-diagram-why`
