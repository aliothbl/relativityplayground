# Journal — SPEC-20261211-1832

## SNAPSHOT (overwrite — MUST fit in the first 60 lines of the file)

**Last updated:** 2026-12-11 20:08
**Where I am:** task 1.0 done (af1734e, review APPROVED WITH OBSERVATIONS, fixes applied); task 2.0 implemented + e2e green, review cycle 1 running; task 3.0 FabricScene.tsx + tests/fabric-3d.spec.ts written, not yet wired into the island
**Next step:** apply task 2.0 review findings → commit 2.0 → wire lazy FabricScene into SpacetimeFabric (renderer choice, error boundary, data-renderer) → review 3.0
**Last decision:** page unlinked + noindex until fabric-analogy-view (user 19:46)
**Current blocker:** none
**On resume, read:** this SPEC's main.md, techspec.md, tasks.md, LOG decisions

### Phases
| # | Description | Status | Updated |
|---|---|---|---|
| 1 | Task 1.0 fabric core | done | 2026-12-11 19:58 |
| 2 | Task 2.0 page, controls, SVG, Why, e2e | review | 2026-12-11 20:05 |
| 3 | Task 3.0 lazy 3D scene | in progress | 2026-12-11 20:08 |
| 4 | Task 4.0 polish, features, close | pending | 2026-12-11 20:08 |

### Confirmed facts / Likely inferences / Open questions
- fact: web 664 unit tests, fabric e2e 10/10, space-trip + explain e2e 30/30 pass; check 0 errors; lint clean.
- fact: Earth surface rate 0.9999999993046 (deficit 6.9535e-10), Sun 67 s/yr → "1.12 minutes", neutron 0.8096, escape 58.7% c.
- inference: headless Chromium may lack WebGL; the 3D e2e test skips then.
- question: AC-7 (60 fps) needs the user's manual measurement on the deployed unlisted page.

### Key user answers
- "1 escenario propio · 2 esperar · 3 ok" (2026-12-11 19:46).

### Failed attempts
- Prettier reformatted ExplainDrawer to 80 cols → restored, edited by hand.

### Files touched
web/src/scenarios/fabric/*, web/src/components/fabric/*, web/src/components/Drawer.tsx, web/src/components/space-trip/ExplainDrawer.tsx, web/src/layouts/Base.astro, web/src/pages/[locale]/spacetime-fabric/index.astro, web/src/i18n/en.json, web/tests/fabric.spec.ts, web/tests/fabric-3d.spec.ts, web/package.json

### Where I stopped
Waiting for the task 2.0 reviewer.

### Sessions (max 5 lines + 1 aggregate)
- 2026-12-11 19:46–20:08 — techspec, tasks, 1.0 done, 2.0 implemented, 3.0 drafted.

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
