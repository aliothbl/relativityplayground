# Journal — SPEC-20261211-1832

## SNAPSHOT (overwrite — MUST fit in the first 60 lines of the file)

**Last updated:** 2026-12-11 21:02
**Where I am:** all 4 tasks done (1.0 af1734e, 2.0 61d9935, 3.0+4.0 3b1c915); 3.0 review cycle 2 APPROVED WITH OBSERVATIONS; AC-7 measured by the user; closing
**Next step:** specctl close → commit → push → PR → merge after CI
**Last decision:** own quality-change counter instead of drei flipflops (20:56)
**Current blocker:** none
**On resume, read:** this SPEC's main.md, LOG decisions

### Phases
| # | Description | Status | Updated |
|---|---|---|---|
| 1 | Task 1.0 fabric core | done | 2026-12-11 19:58 |
| 2 | Task 2.0 page, controls, SVG, Why, e2e | done (61d9935) | 2026-12-11 20:05 |
| 3 | Task 3.0 lazy 3D scene | done (3b1c915) | 2026-12-11 20:56 |
| 4 | Task 4.0 polish, features, close | done | 2026-12-11 21:01 |

### Confirmed facts / Likely inferences / Open questions
- fact: web 665 unit tests, e2e 58/58 (fabric 12 + fabric-3d 9 incl. GPU memory + bundle budget); check 0 errors; lint clean.
- fact: AC-7 Moto G54 ~58 fps, min 52, resolution 128 (user 20:17, build 61d9935); evidence/ac7-fps-manual.md.
- fact: FabricScene chunk 246 kB gzip (budget 260 kB), only chunk with three's renderer.

### Key user answers
- "1 escenario propio · 2 esperar · 3 ok" (2026-12-11 19:46).
- "Moto G54, ~58 fps, mínimo 52, resolution 128" (2026-12-11 20:17).

### Failed attempts
- Prettier reformatted ExplainDrawer to 80 cols → restored, edited by hand.
- New BufferAttribute per update leaked GL buffers (review C1) → reuse + needsUpdate.

### Files touched
web/src/scenarios/fabric/*, web/src/components/fabric/*, web/src/components/Drawer.tsx, web/src/components/space-trip/ExplainDrawer.tsx, web/src/layouts/Base.astro, web/src/pages/[locale]/spacetime-fabric/index.astro, web/src/i18n/en.json, web/tests/fabric.spec.ts, web/tests/fabric-3d.spec.ts, web/package.json, docs/features/web/scenarios.md

### Where I stopped
Closing the SPEC.

### Sessions (max 5 lines + 1 aggregate)
- 2026-12-11 19:46–21:01 — techspec, tasks 1.0–4.0, two 3.0 review cycles, AC-7 measured on LAN, close.

## LOG (append-only — NEVER edit old entries)
<!-- types: activation discovery decision attempt blocker unblock refactor note completion | new entry: specctl log -->

## 2026-12-11 19:46 — [activation] SPEC activated (branch feat/fabric-real-shape, base main)

## 2026-12-11 19:46 — [decision] User answers to the source spec's open questions

User, 2026-12-11 19:46: "1 escenario propio · 2 esperar · 3 ok".
1. Placement: own scenario page /<locale>/spacetime-fabric/ (not a tab in gravity).
2. Ship with the Analogy view: main auto-deploys to production, so this SPEC ships the page unlinked from home and with <meta name="robots" content="noindex">; fabric-analogy-view adds the home/menu link and removes noindex.
3. The 60 fps criterion stays manual evidence by @aliothbl (measured on the deployed, unlisted page).
Execution mode: autonomous (loop authorization, memory sdd-loop-autonomy); pipeline techspec + tasks (size L).
⎿ commit 5f71d85+dirty · 2 files changed, 1 insertion(+), 84 deletions(-)

## 2026-12-11 19:49 — [decision] Techspec and 4 tasks

techspec.md: pure modules in src/scenarios/fabric (presets, state+URL v=1, view, color, probe, labels); island SpacetimeFabric with SVG cross-section rendered by default and a React.lazy three/r3f/drei scene when WebGL is available and reduced motion is off; square plane with radii clamped at r_s (horizon = flat dark disc + ring); depth = (z(r) − z(extent))·k/extent with k a power of ten capped at depth ≤ extent; color by log clock deficit normalized per scene (viridis stops); collapse derived from radiusKm ≤ 9/8 r_s; extent = 4·max(R, 9/8 r_s); Base.astro noindex prop. Tasks: 1.0 core, 2.0 page+controls+SVG+e2e, 3.0 3D scene, 4.0 polish.
⎿ commit 5f71d85+dirty · 4 files changed, 621 insertions(+), 93 deletions(-)

## 2026-12-11 19:57 — [note] task 01 review cycle 1: APPROVED WITH OBSERVATIONS

⎿ commit 5f71d85+dirty · 8 files changed, 732 insertions(+), 158 deletions(-)

## 2026-12-11 19:57 — [decision] Task 1.0 review fixes and interface deviations

Review 1 (APPROVED WITH OBSERVATIONS): M1 — deviations from techspec recorded: custom objects carry their own radius (`radiusKm` on the custom object, URL `r0=<km|bh>`) because the compress slider needs a top; buildMesh(body, extent, k, segments, reuse?) and probeValues(fraction, body, extent) take the derived body/extent instead of the state. M2 — buildMesh reuses arrays when the resolution is unchanged. M3 — `body.radius ?? null` everywhere (a radius-less Body is a black hole). M4 — sweep test over 201 slider positions × presets + extreme customs × auto/max exaggeration. Low: unreadable custom URL no longer keeps a stray rk; DEFAULT_STATE deep-frozen; single physics import.
⎿ commit 5f71d85+dirty · 8 files changed, 732 insertions(+), 158 deletions(-)

## 2026-12-11 20:01 — [attempt] Task 2.0 implemented, 3.0 scene drafted

2.0: shared Drawer extracted from ExplainDrawer; island SpacetimeFabric (URL sync, data-renderer="svg" for now), ObjectPicker (presets + custom with pluralized mass labels), CompressSlider (Buchdahl tick), ExaggerationSlider (factor on screen, capped), ProbePanel, Legend (shared colorRange), FabricCrossSection (tap/drag to probe, horizon band), FabricWhy; Base.astro noindex; e2e fabric.spec.ts (probe, collapse, url-state, fallback ×2, a11y ×2, noindex) 10/10. 3.0: FabricScene.tsx (square mesh from buildMesh with array reuse, vertex colors, 32-segment wire, bend-in animation, horizon ring, probe marker, tap-to-probe, PerformanceMonitor 128/64/32, AdaptiveDpr, data-ready) and fabric-3d.spec.ts (lazy ×2 + WebGL smoke) written, not wired yet.
⎿ commit af1734e+dirty · 6 files changed, 136 insertions(+), 83 deletions(-)

## 2026-12-11 20:08 — [note] task 02 review cycle 1: APPROVED WITH OBSERVATIONS

⎿ commit af1734e+dirty · 6 files changed, 141 insertions(+), 83 deletions(-)

## 2026-12-11 20:08 — [decision] Task 2.0 review fixes; 2.0 and 3.0 share one commit

Review 2 (APPROVED WITH OBSERVATIONS): M1 custom black hole — an empty radius field now means a black hole (customFrom keeps null; URL r0=bh loads clean; test added). M2 fallback tests now run against the real renderer choice (3D when WebGL, asserted) vs SVG. M3 per-preset well depth checked via cross-section data-depth against view.ts; custom test types neutron-star values starting from Earth. M4 collapse test steps back to just above 9/8 r_s (3.32–4 km for the Sun) and checks the limit tick. Lows: "center" spelling, no aria-live double announcement on the compress readout, useId for the probe heading. The user asked to continue with 3.0 while review 2 ran, so the island's 3D wiring landed in the same working tree: 2.0 and 3.0 are committed together and review 3.0 covers FabricScene, SceneBoundary, the island's renderer choice and fabric-3d.spec.ts.
⎿ commit af1734e+dirty · 6 files changed, 145 insertions(+), 83 deletions(-)

## 2026-12-11 20:17 — [note] AC-7 measured by user: Moto G54 ~58 fps, min 52, resolution 128

User, 2026-12-11 20:17: "Moto G54, ~58 fps, mínimo 52, resolution 128". Measured on the production build at 61d9935 served on the LAN (astro preview bound to the LAN IP), Chrome DevTools frame rendering stats. Criterion 7 checked; report in evidence/ac7-fps-manual.md.
⎿ commit 61d9935+dirty · 3 files changed, 29 insertions(+), 13 deletions(-)

## 2026-12-11 20:18 — [note] task 03 review cycle 1: CHANGES REQUESTED

⎿ commit 61d9935+dirty · 3 files changed, 34 insertions(+), 13 deletions(-)

## 2026-12-11 20:25 — [decision] Task 3.0 review cycle 1 fixes

Commit 60aad1a. C1 GPU leak: writeAttribute reuses the attribute (needsUpdate), geometries disposed on replace/unmount; e2e memory tests count createBuffer−deleteBuffer (mutation-checked: leak reinstated → 75/109 live buffers vs limit 26). H1: body memo on [object, radiusKm]; color effect split from positions. M1: QUALITY steps (segments × DPR scale) with onDecline/onIncline, flipflops 4; AdaptiveDpr removed; data-dpr. M2: white ring at the star surface. M3: data-ready from the first useFrame with filled geometry, data-horizon from the horizon Ring mount, positive control for THREE_CHUNK, test renamed. M4: e2e gzip budget 260 kB + "isWebGLRenderer only in FabricScene" build guard (runs after the CI build). Lows done: L1 square lineSegments grid, L2 markers/normals follow the bend, L3 incline, L4 loseContext, L5 fallback keeps scene box, L7 onError → renderer svg, L8 rampRgbInto. Not done, justified: L6 touch-none (orbit needs the gesture; page scrolls outside the scene), L9 frameloop demand (PerformanceMonitor needs continuous frames; AC-7 measured 58 fps avg). Suite: 665 unit, check 0, lint clean, e2e 58/58.
⎿ commit 60aad1a+dirty · 3 files changed, 38 insertions(+), 13 deletions(-)

## 2026-12-11 20:56 — [note] task 03 review cycle 2: APPROVED WITH OBSERVATIONS

⎿ commit 3b1c915+dirty · 3 files changed, 46 insertions(+), 13 deletions(-)

## 2026-12-11 20:56 — [decision] Task 3.0 review cycle 2 observations

Commit 3b1c915. N1 (medium): drei flipflops counted no-op inclines at the top level, shutting the monitor off after ~13 s on a healthy 60/120 Hz screen — replaced by our own counter of real level changes (MAX_QUALITY_CHANGES = 6), no flipflops. N2: QUALITY fallback no longer a hardcoded index (LOWEST). N4: the dist/ bundle-budget test skips when BASE_URL targets a deployed site. N3 (one-frame marker position on object change) left as Low: invisible at 60 fps, and the bend-in restarts from flat on object change. AC-7 evidence stays the user's 20:17 measurement on 61d9935: the fixes since then only remove per-update work (leak, mesh rebuild on probe) and make quality adaptation work both ways. fabric e2e 21/21.
⎿ commit 3b1c915+dirty · 3 files changed, 50 insertions(+), 13 deletions(-)

## 2026-12-11 21:01 — [completion] Spacetime Fabric real-shape view delivered (unlisted, noindex)

Delivered /<locale>/spacetime-fabric/ (unlinked + noindex until fabric-analogy-view): presets (Earth, Sun, white dwarf, neutron star, 10 M☉ black hole) + custom mass/radius, Compress slider collapsing to a black hole at 9/8 r_s, true-scale depth with a labelled ×10^k exaggeration, viridis clock-rate coloring, probe (distance, clock rate, time lost per year, escape speed, distance to horizon), shareable URL v=1, Why? drawer. SVG cross-section first and as fallback (reduced motion / no WebGL / 3D error); lazy three/r3f/drei scene (246 kB gzip, only on this page) with adaptive quality. AC-1..6 by e2e verify; AC-7 manual by the user (Moto G54 ~58 fps, min 52). Feature doc docs/features/web/scenarios.md updated.
⎿ commit 3b1c915+dirty · 7 files changed, 82 insertions(+), 38 deletions(-)

## 2026-12-11 21:02 — [note] verify: 6/6 criteria passed (commit `3b1c915`)

- PASS: Presets and custom object show the right well and probe num…
- PASS: Compressing past 9/8 r_s turns the object into a black hole…
- PASS: A shared URL restores the scene | verify: `cd web && npx pl…
- PASS: Without WebGL or with reduced motion, the SVG fallback show…
- PASS: At 360×740 no horizontal scroll and axe finds no serious or…
- PASS: The 3D code is not loaded on other pages | verify: `cd web …
