# Task 1.0: Fabric core — presets, state + URL codec, view math, color ramp, probe values, labels

**Covers:** AC-1 (numbers), AC-2 (collapse rule), AC-3 (URL codec); techspec § Component Overview rows 1–6.

## Subtasks
- [x] 1.1 `src/scenarios/fabric/presets.ts` — Earth, Sun, white dwarf (Sirius B), neutron star, 10 M☉ black hole (2026-12-11 19:58, commit `af1734e`)
- [x] 1.2 `state.ts` — FabricState, defaults, validation, URL codec v=1 (per-field fallback, compress only shrinks) (2026-12-11 19:58, commit `af1734e`)
- [x] 1.3 `view.ts` — bodyOf (collapse ≤ 9/8 r_s), extent, depth, exaggeration auto/cap, compress slider scale, mesh (float64 physics → float32 positions), cross-section (2026-12-11 19:58, commit `af1734e`)
- [x] 1.4 `color.ts` — viridis ramp over per-scene log deficit (2026-12-11 19:58, commit `af1734e`)
- [x] 1.5 `probe.ts` — rate, seconds lost/yr, escape speed (outside only), horizon distance (2026-12-11 19:58, commit `af1734e`)
- [x] 1.6 `labels.ts` — Intl distances, rates, speeds, factors (2026-12-11 19:58, commit `af1734e`)

## Tests
- [x] 1.7 `fabric.test.ts` — codec round-trips/fallbacks, collapse, framing, slider scale, exaggeration, mesh vs physics, perf, probe vs physics, ramp, labels (2026-12-11 19:58, commit `af1734e`)
