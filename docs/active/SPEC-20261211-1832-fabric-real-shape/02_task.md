# Task 2.0: Page, island, controls, probe panel, SVG cross-section, Why drawer, URL sync

**Covers:** AC-1, AC-2, AC-3, AC-4, AC-5; techspec § Component Overview rows 7–9, 11.

## Subtasks
- [ ] 2.1 `Base.astro` `noindex` prop; page `/[locale]/spacetime-fabric/` (unlinked, noindex — user decision 2)
- [ ] 2.2 `SpacetimeFabric.tsx` island: state, URL replaceState sync, data-loaded, renderer choice (SVG until 3D)
- [ ] 2.3 Controls: ObjectPicker (presets + custom mass/unit/radius), CompressSlider (collapse marker), ExaggerationSlider (factor on screen)
- [ ] 2.4 ProbePanel + probe distance slider; FabricCrossSection SVG (well, object, horizon, probe, tap to probe); Legend
- [ ] 2.5 Extract `components/Drawer.tsx` from ExplainDrawer; FabricWhy with the rubber-sheet caveat
- [ ] 2.6 Messages in en.json

## Tests
- [ ] 2.7 `tests/fabric.spec.ts`: probe, collapse, url-state, fallback, a11y (light + dark, 360 px)
