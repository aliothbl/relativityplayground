# SPEC-20261212-1819: gravity black hole view

**Status:** done
**Size:** M
**Owner:** @aliothbl
**Created:** 2026-12-12 18:19
**Activated:** 2026-12-12 20:38
**Completed:** 2026-12-12 20:51
**Paused at:** —
**Final commit:** `06f0777`
**Keywords:** black-hole, horizon, photon-sphere, top-down, svg, ship, 2d
**Features:** web/scenarios
**Branch:** feat/gravity-black-hole-view
**Program:** relativity-playground
**Workspace:** —
**Origin:** product spec `docs/product-spec.md` § Phase 2: Gravity Clocks. User, 2026-12-12 18:19: "pode criar as SPECs da Fase 2"
**Summary:** Simple 2D top-down black-hole view for Gravity Clocks: horizon, photon sphere and the user's ship at the slider's distance, with the clock rate at the ship.

## Goal

The black-hole place needs a picture: where the ship is compared with the horizon and the photon sphere, so 1.01 r_s feels as close as it is.

## Scope

**IN:**
- An inline SVG top-down view: a black disc for the horizon (r_s), a dashed ring for the photon sphere (1.5 r_s, labelled), the ship at the slider's distance, and the ship's clock rate printed next to it.
- A log radial scale, so 1.01× and 100× both fit on 360 px. The scale is stated in a caption.
- Dragging the ship moves the same distance slider (one state). The ship is also keyboard reachable through the slider.
- Reduced motion: no orbiting animation, static ship.

**OUT:**
- Ray-traced lensing or accretion discs (Phase 3)
- 3D

## Invariants

- ALWAYS the ship's radius = the slider's distance (single state)
- NEVER the ship drawn at or inside the horizon

## Implementation

`components/gravity/BlackHoleView.tsx` + `scenarios/gravity/bhview.ts` (pure radial mapping, Vitest). It reuses the fabric's `color.ts` ramp for the clock-rate tint, if that helps readability.

### Data model

| Entity | Fields / change |
|---|---|
| — | no data change (reads `GravityState.bhDistance`) |

## Risks

- A log scale can mislead about distances — mitigation: a labelled caption and tick marks at 1.5×, 3×, 10× and 100× r_s.

## Success signals

- Users drag the ship toward the horizon (the slider minimum is reached in tests and in shared URLs).

## Acceptance criteria

- [x] The view shows the horizon, a labelled photon sphere and the ship at the slider's distance; dragging the ship updates the slider and the clock (2026-12-12 20:49, commit `f0401eb`, verify: exit 0) | verify: `cd web && npx playwright test gravity --grep bh-view`
- [x] The radial mapping is monotonic, places 1.01× and 100× inside the view at 360 px and keeps the ship outside the horizon (2026-12-12 20:49, commit `f0401eb`, verify: exit 0) | verify: `cd web && npx vitest run src/scenarios/gravity/bhview`
