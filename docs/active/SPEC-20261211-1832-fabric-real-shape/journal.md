# Journal — SPEC-20261211-1832

## SNAPSHOT (overwrite — MUST fit in the first 60 lines of the file)

**Last updated:** 2026-12-11 19:57
**Where I am:** start — nothing done yet
**Next step:** <first concrete step>
**Last decision:** —
**Current blocker:** none
**On resume, read:** this SPEC's main.md

### Phases
| # | Description | Status | Updated |
|---|---|---|---|
| 1 | <phase> | pending | 2026-12-11 19:46 |

### Confirmed facts / Likely inferences / Open questions
<!-- anti-hallucination by structure: separate what is KNOWN (verified in code/tests) from what is a GUESS (inferred) from what is OPEN. Never treat an inference as a fact. -->
- fact:
- inference:
- question:

### Key user answers

### Failed attempts

### Files touched

### Where I stopped

### Sessions (max 5 lines + 1 aggregate)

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
