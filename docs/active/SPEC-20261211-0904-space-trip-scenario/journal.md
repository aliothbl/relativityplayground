# Journal — SPEC-20261211-0904

## SNAPSHOT (overwrite — MUST fit in the first 60 lines of the file)

**Last updated:** 2026-12-11 16:50
**Where I am:** 1.0, 2.0 done; 3.0 fixes 08a0b25 in review cycle 2; 4.0 implemented in worktree /tmp/claude-1001/s/191943324118/scratchpad/wt4 (branch wip/task4, 8cd7adc; tests green)
**Next step:** 3.0 verdict → mark done → fast-forward/cherry-pick wip/task4 onto feat branch (squash into one task commit) → review 4.0 cycle 1
**Last decision:** M-3 low-speed precision → new SPEC SPEC-20261211-1530-lib-precision-low-speed (user, 2026-12-11; PR #5)
**Current blocker:** none
**On resume, read:** main.md; docs/features/web/physics.md, web/shell.md, web/i18n.md; docs/product-spec.md § Phase 1

### Phases
| # | Description | Status | Updated |
|---|---|---|---|
| 1 | techspec.md | done | 2026-12-11 15:16 |
| 2 | tasks.md + NN_task.md | done | 2026-12-11 15:16 |
| 3 | Implement tasks 1.0–6.0 (sdd-run-task + review) | in progress (1.0, 2.0 done) | 2026-12-11 15:34 |
| 4 | Verify, features, close, PR | pending | 2026-12-11 15:06 |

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

## 2026-12-11 15:06 — [activation] SPEC activated (branch feat/space-trip-scenario, base main)

## 2026-12-11 15:06 — [decision] Pipeline: techspec only (+ tasks); mode: autonomous

User answers (2026-12-11): pipeline "techspec + tasks (Recommended)" — no separate PRD, main.md + docs/product-spec.md are the product source; mode "Autónomo (Recommended)" — run techspec → tasks → sdd-run-task per task (with sdd-task-reviewer) without stopping between phases, within the loop gates. lib-docs-release: "Sí, después del space-trip (Recommended)".
⎿ commit 588acb2+dirty · 2 files changed, 2 insertions(+), 71 deletions(-)

## 2026-12-11 15:10 — [decision] TechSpec: gap-only state, two-segment log slider, page /<locale>/space-trip/

- State stores only gap (1 − β); URL v=1 codec (d, dist, unit, g, rt, ta, wa), invalid fields fall back to defaults; history.replaceState (no history flood).
- Slider: 1000 positions, log β (1e-7…0.5) for 0–500, log gap (0.5…1e-6) for 500–1000; stops are buttons with exact gaps. Position 0 = β 1e-7 (assumption: spec "0%" = slowest; a trip needs speed > 0).
- Results computed eagerly from web/src/physics; Launch is presentation only (reduced motion shows results at once).
- Rich islands import Paraglide `m` with a locale prop — supersedes DEC-20261211-1338-islands-get-props for islands needing parametrised strings (functions can't cross the island prop boundary).
- Presets: Moon 384,400 km, Mars 225e6 km (average), Sun 1 au, Proxima 4.24 ly, Galactic Center 26,000 ly, Andromeda 2,537,000 ly. Stops: car 490 km/h, Parker 192 km/s, 50/90/99/99.99%.
- New deps: motion, @axe-core/playwright (dev).
⎿ commit 6cbb59b+dirty · 1 file changed, 1 insertion(+)

## 2026-12-11 15:16 — [note] Task breakdown: 6 tasks (01–06_task.md)

1.0 scenario core (pure modules + unit) · 2.0 page/island/messages/URL sync (e2e url-state) · 3.0 inputs (e2e near-c) · 4.0 results + twin (e2e proxima, twin) · 5.0 Launch animation + clocks (e2e reduced-motion) · 6.0 a11y/360 px pass (e2e a11y). AC-n = main.md acceptance criterion n (no prd.md). Mode autonomous: proceeding to sdd-run-task without approval stop.
⎿ commit 6cbb59b+dirty · 2 files changed, 13 insertions(+), 1 deletion(-)

## 2026-12-11 15:28 — [note] task 01 review cycle 1: CHANGES REQUESTED

C-1 crafted custom distance (1e300 ly) overflows to Infinity → tripTimes throws; H-1 stop snapping missing in scale.ts. Medium: unused GAP_MAX, duration boundary tests. M-3 (user decision): "behind" difference loses up to 1.7% precision at everyday speeds — root cause in web/src/physics (and the Python reference), cancellation in earth − traveler.
⎿ commit b47eeba

## 2026-12-11 15:33 — [note] task 01 review cycle 2: APPROVED WITH OBSERVATIONS

C-1 and H-1 fixed (fd3b1c2). Low observations carried forward: L-1 URL gap below slider minimum (thumb at min, results at URL speed) — acceptable, documented; L-2 compact-notation boundary test; L-3 cap readability; L-4 the slider (task 3.0) MUST use positionToGapSnapped and the custom-distance input MUST reuse isValidDistance(v, unit).
⎿ commit fd3b1c2+dirty · 1 file changed, 45 insertions(+), 96 deletions(-)

## 2026-12-11 15:41 — [note] task 02 review cycle 1: APPROVED WITH OBSERVATIONS

No Critical/High. Medium fixed before marking done:
- M-1 formatPercent rounded β < 1e-6 to "0%" (car stop, slider min) → below 1% use 3 significant digits ("0.0000454%"); unit + e2e (car-speed link) tests.
- M-2 no-new-history check moved 2.0 → 3.0 is now subtask 3.5 + required e2e in 03_task.md (still delivered in this SPEC — not a deferral).
- M-3 reload test compares all four readouts before/after reload and waits for data-loaded; first test also asserts traveler time.
Low (optional, not done): pre-hydration default flash (aria-busy) → revisit in 6.0 a11y pass; replaceState drops foreign query params (acceptable, URL is the scenario); labels.ts untested (covered by e2e); "·" title separator literal; shell.md still lists DEC-…-islands-get-props as active → fix at feature update (phase 4).
Checks: lint 0, astro check 0 errors, vitest 304/304, playwright 9/9.
⎿ commit cafeb44+dirty · 5 files changed, 35 insertions(+), 7 deletions(-)

## 2026-12-11 16:11 — [note] task 03 review cycle 1: CHANGES REQUESTED

H-1 slider arrow keys stuck at stops (±1 position re-snapped to the same stop). Fixed: positionToGapSnapped(position, stops, fromGap) only snaps to stops strictly beyond the current gap in the move direction — compares gaps, not positions (the reviewer's position-based sketch would still stick: stop at 561.3 vs rounded thumb 561). Unit tests (every stop ±1 leaves it; 20 steps from 50% move) + e2e arrow-key test.
M-1 re-selecting Custom restored 10 ly instead of the URL's distance → lastCustom synced from props; e2e.
Low done: L-1 (no aria-live on readout; thumb has aria-valuetext), L-4 (dropped duplicate group aria-labels), L-5 (isValidAge requires integers; unit test), L-6 ({max} via Intl from MAX_DISTANCE_LY). Not done: L-2 duplicate speed display → decided in task 4.0; L-3 unit select while text invalid (visible as invalid; acceptable).
Checks: lint 0, check 0 errors, vitest 309/309, playwright 15/15.
⎿ commit 08a0b25

## 2026-12-11 16:16 — [attempt] task 04 implemented in a worktree while 3.0 is in review

Worktree /tmp/claude-1001/s/191943324118/scratchpad/wt4 (branch wip/task4, rebased on 08a0b25) so the reviewer's checks on the main checkout are not disturbed. ResultsCard (destination, speed, Earth, traveler, difference, γ, comparison), TwinAges + Avatar (4 buckets, data-bucket), ageBucket in scenarios/space-trip/ages.ts, comparisonText + plural rules in labels.ts; trip summary moved into the card (settles 3.0 review L-2: slider readout = control value, card = trip context). Unit 322/322, e2e 18/18 (proxima, twin, behind), lint 0, check 0 errors.
Gotcha: a fresh worktree compiles Paraglide with no messages until project.inlang/cache is copied from the main checkout (plugins load from CDN cache).
Dev server for the user on http://127.0.0.1:4400 (main checkout).
⎿ commit 08a0b25+dirty · 1 file changed, 11 insertions(+), 3 deletions(-)

## 2026-12-11 16:20 — [note] task 03 review cycle 2: APPROVED WITH OBSERVATIONS

H-1, M-1, L-1/4/5/6 confirmed fixed. New M-2 (drag through a stop flickered: direction rule applied to absolute pointer positions) fixed in 2370676: direction-aware snapping only after a key press (ref set onKeyDown, cleared onPointerDown); e2e drags slowly through 90% asserting aria-valuenow never decreases and release lands exactly on 90%. L-7 trailing blank line fixed. L-2 settled in task 4.0 (summary moved into the results card). Checks: lint 0, check 0 errors, vitest 309/309, playwright 16/16.
⎿ commit 2370676

## 2026-12-11 16:37 — [decision] Launch is presentation only; results stay visible (deviates from techspec 'revealed when it ends')

Task 5.0 (worktree branch wip/task5, 282437b): the results card is always visible and updates live; Launch only animates the two clocks (0 → final over 3 s, Earth hand 3 turns, traveler 3/γ) and the ship (out, or out and back). Why: a shared URL must show its results without pressing Launch (P-4, AC-3), and hiding numbers behind a timer would couple correctness to presentation — the techspec's own rejected alternative. AC-6 still holds: under reduced motion Launch jumps straight to the end state.
Motion is imported dynamically on the first launch (separate 78 KB chunk, P-6). Pure helpers in scenarios/space-trip/launch.ts (+ unit). formatDuration(0) now reads "0 seconds". Checks in worktree: unit 327/327, e2e 21/21 (reduced-motion, launch mid-flight + live inputs), lint 0, check 0 errors.
⎿ commit 6ebcda5

## 2026-12-11 16:40 — [note] task 04 review cycle 1: APPROVED WITH OBSERVATIONS

M-1 birthday count could contradict the twin ages (4.0095 ly, 99%, round trip: "21 vs 28" + "6 birthdays") → round trips count floor(twin) − floor(traveler); unit test with the reproduction. Techspec wording "Birthdays = floor(differenceS / JULIAN_YEAR)" now holds for one-way trips only (decision recorded here; no AC change).
M-2 Difference row off in the last digit at everyday speeds (earth − traveler cancellation) = the issue the user already routed to SPEC-20261211-1530-lib-precision-low-speed ("SPEC nuevo, después", 2026-12-11; PR #5) — same root cause and scope (special.ts/special.py difference). No new deferral decision needed.
Low done: singular birthday message takes {count} (plural rule category, not a literal 1); avatar label "age {age}" (no plural); figcaption aria-hidden (name read once); e2e asserts the Difference row; Moon test retagged "results"; JULIAN_YEAR constant in e2e.
For AC-1 at close: the page shows the traveler time as "221 days" (= 0.604 y); e2e checks data-seconds ≈ 0.60 y.
Fix commit 4b62a17. Checks: lint 0, check 0 errors, vitest 323/323, playwright 19/19.
⎿ commit 4b62a17

## 2026-12-11 16:45 — [note] Two pushed commits lack the Spec trailer (R.17); user: keep them, no force push

6ebcda5 (task 4.0 code) and 2380fe5 (task 5.0 code) were committed and pushed with git's default "Squashed commit of the following:" message, without the "Spec: SPEC-20261211-0904-space-trip-scenario" trailer. They came from `git merge --squash` of the worktree branches; the commit and push happened outside my commands (my own git commit then found nothing to commit) — most likely the VS Code git integration.
Both commits belong to this SPEC: 6ebcda5 = task 4.0 (results card, twin ages), 2380fe5 = task 5.0 (Launch, clocks).
User decision (2026-12-11 16:44): "déjalo anotado en el diario, sin force push" — history stays as is.
Prevention: no more `git merge --squash`; worktree work is brought in with commits created in the same command (cherry-pick + amend message, or explicit commit).
⎿ commit 2380fe5

## 2026-12-11 16:50 — [note] task 05 review cycle 1: APPROVED WITH OBSERVATIONS

Reviewer accepted the logged decision (results always visible; Launch presentation only) — no AC broken; Motion chunk lazy, not preloaded (P-6).
H-1 unhandled failure of import("motion") left the clocks at 0 and busy → try/catch shows the end state (as reduced motion); e2e blocks lazy chunks after hydration and asserts the end state.
M-1 double tap / unmount while Motion loads could start untracked animations → run-token ref (latest Launch only, bumped on unmount); e2e double tap ends at progress 1, not busy.
Low done: reduced-motion path clears running; aria-busy moved from the button to the clocks container; e2e waits poll instead of fixed sleeps; "traveling" spelling; Intl formatters cached (clocks format each frame).
Fix commit dc85a0c. Checks: lint 0, check 0 errors, vitest 328/328, playwright 25/25 (incl. a11y from task 6.0, f3e728d).
⎿ commit dc85a0c
