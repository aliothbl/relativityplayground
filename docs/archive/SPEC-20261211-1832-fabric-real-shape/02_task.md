# Task 2.0: Page, island, controls, probe panel, SVG cross-section, Why drawer, URL sync

**Covers:** AC-1, AC-2, AC-3, AC-4, AC-5; techspec § Component Overview rows 7–9, 11.

## Subtasks
- [x] 2.1 `Base.astro` `noindex` prop; page `/[locale]/spacetime-fabric/` (unlinked, noindex — user decision 2) (2026-12-11 20:05, commit `61d9935`)
- [x] 2.2 `SpacetimeFabric.tsx` island: state, URL replaceState sync, data-loaded, renderer choice (SVG until 3D) (2026-12-11 20:05, commit `61d9935`)
- [x] 2.3 Controls: ObjectPicker (presets + custom mass/unit/radius), CompressSlider (collapse marker), ExaggerationSlider (factor on screen) (2026-12-11 20:05, commit `61d9935`)
- [x] 2.4 ProbePanel + probe distance slider; FabricCrossSection SVG (well, object, horizon, probe, tap to probe); Legend (2026-12-11 20:05, commit `61d9935`)
- [x] 2.5 Extract `components/Drawer.tsx` from ExplainDrawer; FabricWhy with the rubber-sheet caveat (2026-12-11 20:05, commit `61d9935`)
- [x] 2.6 Messages in en.json (2026-12-11 20:05, commit `61d9935`)

## Tests
- [x] 2.7 `tests/fabric.spec.ts`: probe, collapse, url-state, fallback, a11y (light + dark, 360 px) (2026-12-11 20:05, commit `61d9935`)
