# SPEC-20261211-1832: fabric real shape

**Status:** done
**Size:** L
**Owner:** @aliothbl
**Created:** 2026-12-11 18:32
**Activated:** 2026-12-11 19:46
**Completed:** 2026-12-11 21:03
**Paused at:** —
**Final commit:** `3b1c915`
**Keywords:** spacetime-fabric, 3d, three, react-three-fiber, flamm, probe, compress, buchdahl, time-color, svg-fallback, url-state
**Features:** web/scenarios
**Branch:** feat/fabric-real-shape
**Program:** spacetime-fabric
**Workspace:** —
**Origin:** `docs/spacetime-fabric-spec.md` (user, 2026-12-11 18:30)
**TechSpec:** techspec.md (2026-12-11 19:58)
**Tasks:** tasks.md (2026-12-11 19:58)
**Summary:** Milestone 1 of Spacetime Fabric: a rotatable 3D grid of the real (Flamm) shape around one object, presets, compress slider to black hole, time-as-color, probe, 2D SVG fallback, "Why?" caveat and URL state.

## Goal

Ship the famous "bent spacetime" picture honestly: the true curved geometry around one non-rotating object, with time dilation shown as color and every number backed by `web/src/physics`. Source: `docs/spacetime-fabric-spec.md` § User experience 1–4, Milestone 1.

## Scope

**IN:**
- Page `/<locale>/spacetime-fabric/` (own scenario page — user 2026-12-11 19:46; unlinked + noindex until fabric-analogy-view ships), lazy-loaded 3D island (three + @react-three/fiber + @react-three/drei), ~128×128 PlaneGeometry with heights/vertex colors recomputed on change.
- Presets: Earth, Sun, white dwarf, neutron star, 10 M☉ black hole; custom mass (Earth/Sun masses) and radius (km).
- Grid-bend animation, rotate (drag) and zoom (pinch/scroll).
- Compress slider (mass fixed, radius shrinks); below 9/8 r_s (Buchdahl) the object collapses to a black hole with the event horizon marked.
- Exaggeration slider with the factor shown on screen ("depth shown × 10 billion").
- Time as color: colorblind-safe clock-rate ramp + legend.
- Probe: clock rate, seconds lost per year vs far away, escape speed, distance to the horizon.
- 2D SVG cross-section fallback (no WebGL or reduced motion) with the same probe and numbers.
- "Why?" drawer with the rubber-sheet caveat (reuses the drawer from space-trip-explain-tour).
- URL state: preset or mass+radius, exaggeration, probe position (view mode joins in the analogy SPEC); all text via Paraglide; numbers via Intl.
- Adaptive resolution when frames drop.

**OUT:**
- Analogy (rubber-sheet) view and multiple objects → fabric-analogy-view. Light/orbits → fabric-light-orbits. Kerr.

## Invariants

- ALWAYS every displayed number comes from `web/src/physics` (P-1).
- ALWAYS the 3D code loads only on this page (lazy island); other pages' bundles unchanged.
- NEVER render the Real shape inside an object smaller than 9/8 r_s as a static star.

## Implementation

Size L: techspec + tasks before coding. State in a pure module like Space Trip (`src/scenarios/fabric/`), URL codec with versioning, scene component isolated so the SVG fallback shares the same state and probe logic.

### Data model

| Entity | Fields / change |
|---|---|
| FabricState | object (preset or mass/radius), exaggeration, probe (r, θ) |

## Risks

- 60 fps on a mid-range Android with 16k vertices recomputed per drag — mitigation: typed arrays, recompute only on change, adaptive resolution; measure early.
- three.js bundle size — mitigation: lazy island, tree-shaken imports, budget check in CI.
- WebGL unavailable or flaky in CI — mitigation: e2e covers the SVG fallback by default; WebGL path smoke-tested where available.

## Success signals

- People share fabric links with a black hole compressed past its horizon.

## Acceptance criteria

- [x] Presets and custom object show the right well and probe numbers (2026-12-11 21:02, commit `3b1c915`, verify: exit 0) | verify: `cd web && npx playwright test fabric --grep probe`
- [x] Compressing past 9/8 r_s turns the object into a black hole with the horizon marked (2026-12-11 21:02, commit `3b1c915`, verify: exit 0) | verify: `cd web && npx playwright test fabric --grep collapse`
- [x] A shared URL restores the scene (2026-12-11 21:02, commit `3b1c915`, verify: exit 0) | verify: `cd web && npx playwright test fabric --grep url-state`
- [x] Without WebGL or with reduced motion, the SVG fallback shows the same probe values (2026-12-11 21:02, commit `3b1c915`, verify: exit 0) | verify: `cd web && npx playwright test fabric --grep fallback`
- [x] At 360×740 no horizontal scroll and axe finds no serious or critical violation (2026-12-11 21:02, commit `3b1c915`, verify: exit 0) | verify: `cd web && npx playwright test fabric --grep a11y`
- [x] The 3D code is not loaded on other pages (2026-12-11 21:02, commit `3b1c915`, verify: exit 0) | verify: `cd web && npx playwright test fabric --grep lazy`
- [x] 60 fps on a mid-range Android phone (or adaptive resolution keeps it ≥ 50 fps) | evidence: manual @aliothbl (2026-12-11 20:17, commit `61d9935`)

## Open questions (user decisions, from the source spec)

- Where does it live: its own scenario in the menu, or a tab inside the gravity scenario?
- Spinning objects (Kerr, frame dragging): ever in scope? (different, harder model)
- Ship milestone 1 alone, or wait for the Analogy view?

- Not a criterion yet: "probe values match the main app's gravity scenario" — that scenario (Phase 2) is not planned; add the criterion when it exists.
