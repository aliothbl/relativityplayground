# Task 3.0: Lazy 3D scene

**Covers:** AC-6, AC-7 (adaptive resolution; fps measured manually); techspec § Component Overview row 10.

## Subtasks
- [x] 3.1 `FabricScene.tsx` (React.lazy): mesh from buildMesh, vertex colors from the ramp, wire overlay, horizon disc + ring, probe marker (2026-12-11 20:56, commit `3b1c915`)
- [x] 3.2 OrbitControls (drag rotate, pinch/scroll zoom), tap-to-probe (raycast → r, angle) (2026-12-11 20:56, commit `3b1c915`)
- [x] 3.3 Bend animation on object change; PerformanceMonitor → 128/64/32 segments, AdaptiveDpr; `data-resolution` (2026-12-11 20:56, commit `3b1c915`)
- [x] 3.4 Renderer choice: WebGL available and no reduced motion → 3D, else SVG (2026-12-11 20:56, commit `3b1c915`)

## Tests
- [x] 3.5 e2e `lazy` (no three chunk on other pages, none in fallback mode) + WebGL smoke (skips without WebGL) (2026-12-11 20:56, commit `3b1c915`)
