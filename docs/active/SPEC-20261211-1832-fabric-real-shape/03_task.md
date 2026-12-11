# Task 3.0: Lazy 3D scene

**Covers:** AC-6, AC-7 (adaptive resolution; fps measured manually); techspec § Component Overview row 10.

## Subtasks
- [ ] 3.1 `FabricScene.tsx` (React.lazy): mesh from buildMesh, vertex colors from the ramp, wire overlay, horizon disc + ring, probe marker
- [ ] 3.2 OrbitControls (drag rotate, pinch/scroll zoom), tap-to-probe (raycast → r, angle)
- [ ] 3.3 Bend animation on object change; PerformanceMonitor → 128/64/32 segments, AdaptiveDpr; `data-resolution`
- [ ] 3.4 Renderer choice: WebGL available and no reduced motion → 3D, else SVG

## Tests
- [ ] 3.5 e2e `lazy` (no three chunk on other pages, none in fallback mode) + WebGL smoke (skips without WebGL)
