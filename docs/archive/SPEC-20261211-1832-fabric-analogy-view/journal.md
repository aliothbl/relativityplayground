# Journal — SPEC-20261211-1832

## SNAPSHOT (overwrite — MUST fit in the first 60 lines of the file)

**Last updated:** 2026-12-11 22:09
**Where I am:** all 3 tasks done and reviewed (APPROVED WITH OBSERVATIONS, fixes applied); closing
**Next step:** close → PR → merge after CI; user runs AC-3 testers after the merge
**Last decision:** AC-3 accepted incomplete by the user (21:55)
**Current blocker:** none
**On resume, read:** this SPEC's main.md, techspec.md, LOG decisions

### Phases
| # | Description | Status | Updated |
|---|---|---|---|
| 1 | Task 1.0 analogy core | done | 2026-12-11 21:43 |
| 2 | Task 2.0 analogy UI + e2e | done | 2026-12-11 22:04 |
| 3 | Task 3.0 launch | done | 2026-12-11 22:08 |

### Confirmed facts / Likely inferences / Open questions
- fact: 673 unit, check 0, lint clean, e2e 68/68 at 734ec00.
- fact: AC-3 (5 testers) is [accepted-incomplete] — the user tests after the merge.

### Key user answers
- "Aceita incompleto, testo depois do merge" (2026-12-11 21:55).

### Failed attempts
- drei Html labels: first portal stayed empty → own DOM labels positioned in useFrame.
- Camera check via a ball's screen position: balls move as wells merge → data-anchor (plane centre).

### Files touched
web/src/scenarios/fabric/{analogy,state,labels}.ts, fabric.test.ts, web/src/components/fabric/{ViewToggle,AnalogyControls,AnalogyMap,FabricScene,SpacetimeFabric,FabricWhy}.tsx, web/src/i18n/en.json, web/src/pages/[locale]/index.astro, web/src/pages/[locale]/spacetime-fabric/index.astro, web/tests/fabric-analogy.spec.ts, web/tests/fabric.spec.ts, docs/features/web/scenarios.md

### Where I stopped
Closing the SPEC.

### Sessions (max 5 lines + 1 aggregate)
- 2026-12-11 21:09–22:05 — activation, techspec, tasks 1.0–3.0, two reviews applied.

## LOG (append-only — NEVER edit old entries)
<!-- types: activation discovery decision attempt blocker unblock refactor note completion | new entry: specctl log -->

## 2026-12-11 21:10 — [activation] SPEC activated (branch feat/fabric-analogy-view, base main)

## 2026-12-11 21:11 — [decision] Techspec and 3 tasks; open questions settled

Open questions from the source spec: placement (own page) and launch timing (wait for this view) were answered by the user on 2026-12-11 19:46 in SPEC fabric-real-shape ("1 escenario propio · 2 esperar · 3 ok"). Spinning objects (Kerr) are not needed by this SPEC's scope — left open for a future SPEC. Execution mode autonomous (memory sdd-loop-autonomy); size M, techspec + tasks.
Design: analogy.ts (Σ w/√(r²+ε²), ε 0.25, fixed k, relative weights 1/2/3), FabricState + view + analogy objects (URL v=1 additive: view, a), SVG top-down map + lazy 3D sheet with draggable spheres, persistent "analogy" badge (invariant), probe/compress/exaggeration/legend hidden in analogy. Tasks: 1.0 core, 2.0 UI + e2e, 3.0 launch (home link, drop noindex, Why section, features doc).
⎿ commit 092fc30+dirty · 2 files changed, 2 insertions(+), 69 deletions(-)

## 2026-12-11 21:18 — [note] task 01 review cycle 1: APPROVED WITH OBSERVATIONS

⎿ commit 84ee3da+dirty · 3 files changed, 363 insertions(+), 85 deletions(-)

## 2026-12-11 21:43 — [decision] Task 1.0 review fixes + task 2.0 implemented

Commit e2d7050. Task 1.0 review (APPROVED WITH OBSERVATIONS): M1 depthAt clamped to ≤ 1 (frame is sampled; test at 63/100 segments), L1 round2 no -0, L2 moveObject keeps the old coordinate on NaN, L3 SVG map stretches shading (1/max(0.35, deepest)), L4 tests: true rotation, overlap vs both objects, 2-decimal decode, pre-analogy link. Task 2.0: ViewToggle, AnalogyControls, AnalogyMap (SVG top-down, crispEdges cells), FabricScene mode "analogy" (AnalogySheet with the same buffer discipline, Balls dragged on the plane under the ball with OrbitControls disabled while dragging, data-handles for tests, own DOM number labels — drei Html left the first label empty), badge outside the renderers. Prettier must run with --print-width 120 (repo has no prettier config; default 80 reflows files). e2e: fabric-analogy 7/7 + fabric-3d + fabric green (28).
⎿ commit e2d7050+dirty · 1 file changed, 5 insertions(+), 1 deletion(-)

## 2026-12-11 21:55 — [decision] AC-3 (5 testers) accepted incomplete by the user

User, 2026-12-11 21:55: "Aceita incompleto, testo depois do merge". Criterion 3 (5 testers explain why the rubber sheet is only an analogy) is manual evidence by @aliothbl; it will be run after the merge on the public, linked page. Marked [accepted-incomplete] on the criterion; listed in docs/DEFERRED.md by index.
⎿ commit 9033012+dirty · 1 file changed, 1 insertion(+), 1 deletion(-)

## 2026-12-11 21:58 — [note] task 02 review cycle 1: APPROVED WITH OBSERVATIONS

⎿ commit 9033012+dirty · 2 files changed, 7 insertions(+), 2 deletions(-)

## 2026-12-11 22:04 — [decision] Task 2.0 review fixes

Commit 734ec00. H1 badge moved to a caption above the scene (elementFromPoint test at the top edge). M1 URL sync throttled (first write immediate, then at most every 400 ms with a trailing write; tests poll the URL). M2 aria-live announcement after arrow-key moves ("Object 2 is 63% from the left …", uses the formerly unused message slot — L2). M3 e2e analogy GPU memory (keyboard moves + 4 view switches, live buffers < before + 8). M4 onPointerCancel/onLostPointerCapture end a 3D drag. L1 flatView rename. L3 data-anchor (plane centre on screen) must not move while a ball is dragged (ball positions themselves shift as wells merge). L4 ready re-armed on mode change. L5 ballRadius shared in analogy.ts. L6 the one-object explanation moved under the toggle, visible in both views. Suite: 673 unit, check 0, lint clean, e2e 68/68.
⎿ commit 734ec00+dirty · 2 files changed, 11 insertions(+), 2 deletions(-)

## 2026-12-11 22:08 — [note] task 03 review cycle 1: APPROVED WITH OBSERVATIONS

⎿ commit 734ec00+dirty · 5 files changed, 40 insertions(+), 20 deletions(-)

## 2026-12-11 22:08 — [decision] Task 3.0 review fixes

Commit c4aadbf. M1 feature doc no longer lists the removed noindex test; M2 doc describes the badge as a caption above the scene and the one-object hint under the toggle. Lows: URL-throttle gotcha added; test renamed "release:" (no clash with Space Trip's launch tests); why test also checks the space-vs-time point; page description mentions the rubber-sheet comparison. fabric e2e 13/13.
⎿ commit c4aadbf

## 2026-12-11 22:08 — [completion] Spacetime Fabric Analogy view delivered and page launched

Delivered the Analogy view: Real shape / Analogy toggle; rubber sheet z = −K Σ wᵢ/√(rᵢ²+ε²) with up to 3 objects (weights 1/2/3), add/remove, drag in SVG (top-down map) and 3D (numbered balls), arrow-key moves with screen-reader announcements; persistent "Analogy: a picture, not real geometry" caption (invariant); view and objects in the URL (v=1 additive, old links open the Real view). Launch: home page links Spacetime Fabric, page indexable, Why? drawer gains "The Analogy view". AC-1/AC-2 by e2e verify; AC-3 (5 testers) [accepted-incomplete] by the user, to be run after the merge. Feature doc docs/features/web/scenarios.md updated.
⎿ commit c4aadbf+dirty · 4 files changed, 16 insertions(+), 10 deletions(-)

## 2026-12-11 22:09 — [note] verify: 2/2 criteria passed (commit `c4aadbf`)

- PASS: Up to 3 objects can be placed and dragged; wells overlap | …
- PASS: The toggle switches views and the URL restores the chosen v…
