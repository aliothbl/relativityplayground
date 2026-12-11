# SPEC-20261211-1715: space trip ship turnaround

**Status:** done
**Size:** S
**Owner:** @aliothbl
**Created:** 2026-12-11 17:15
**Activated:** 2026-12-11 17:15
**Completed:** 2026-12-11 17:32
**Paused at:** —
**Final commit:** `8848088`
**Keywords:** space-trip, launch, ship, round-trip, turnaround, animation
**Features:** web/scenarios
**Branch:** fix/space-trip-ship-turnaround
**Program:** —
**Workspace:** —
**Origin:** user at 2026-12-11 17:15
**Summary:** On a round trip the Launch ship turns around at the destination and flies home nose first, instead of reversing back.

## Goal

In the Space Trip Launch animation, a round-trip ship reaches the destination and comes back still pointing at the destination, so it looks like it flies home in reverse. The user flagged it (2026-12-11 17:14: "O ponteiro vai para a frente mas a volta é feita de ré, isso não faz sentido"). The ship must face the way it moves.

## Scope

**IN:**
- Ship heading derived from the trip phase: facing the destination on the way out, facing Earth on the way back (round trips).
- Pure helper with unit tests; e2e check of the heading after a round-trip Launch.

**OUT:**
- Any other animation change (turnaround duration, acceleration, clocks).

## Invariants

- ALWAYS the ship's nose points in its direction of travel.
- NEVER change computed results (presentation only).

## Implementation

`shipHeading(progress, roundTrip)` in `web/src/scenarios/space-trip/launch.ts` returns 1 (towards the destination) or −1 (towards Earth); `LaunchView` mirrors the ship polygon with `scale(heading, 1)` and exposes `data-heading` for tests. The turn happens at the destination (progress > 0.5 on round trips).

### Data model

| Entity | Fields / change |
|---|---|
| — | no data change |

## Risks

- —

## Success signals

- A round-trip Launch reads as "fly there, turn, fly back".

## Acceptance criteria

- [x] On a round trip the ship faces the destination on the way out and Earth on the way back (unit + e2e) (2026-12-11 17:31, commit `8848088`)
- [x] One-way trips keep the ship facing the destination throughout (unit) (2026-12-11 17:31, commit `8848088`)
