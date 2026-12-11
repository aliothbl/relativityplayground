# Review: Task 05 - Launch animation with Earth and Traveler clocks

**Reviewer:** AI Code Reviewer
**Date:** 2026-12-11
**Task file:** 05_task.md
**Review cycle:** 1/3
**Status:** APPROVED WITH OBSERVATIONS

## Summary

Commit 2380fe5 adds `LaunchView` (Launch button, SVG ship track, two clocks), `Clock` (SVG dial plus digital readout), pure helpers in `scenarios/space-trip/launch.ts` with unit tests, `formatDuration(0)` → "0 seconds", seven new messages in `en.json`, and two e2e tests (`reduced-motion`, `launch`). Motion is loaded with a dynamic `import("motion")` on the first Launch. The build confirms this: `es.*.js` is a separate 78 KB chunk (28.8 KB gzip), it is not preloaded in `/en/space-trip/index.html`, and `SpaceTrip.*.js` only references it inside the dynamic import (P-6).

I judged the implementation against the journal decision of 2026-12-11 16:37 (results always visible; Launch is presentation only). That decision breaks no acceptance criterion. It supports AC-3, because a shared URL shows its results without any interaction. AC-6 still holds: under reduced motion, Launch jumps straight to the end state, and the results were already visible before the click. Per-frame state is local to `LaunchView`, so the animation does not re-render the inputs or the results card. Inputs stay live during the animation, and the e2e test proves it.

The code is clean and typed, and every check passes. One isolated High finding: the dynamic import has no error handling. One Medium finding: a race while Motion is still loading. Neither one affects the displayed results.

## Files Reviewed

| File | Status | Findings |
|------|--------|----------|
| web/src/components/space-trip/LaunchView.tsx | ⚠️ Issues | 3 (H-1, M-1, L-1, L-2 share it) |
| web/src/components/space-trip/Clock.tsx | ✅ OK | 0 |
| web/src/components/space-trip/SpaceTrip.tsx | ✅ OK | 0 |
| web/src/scenarios/space-trip/launch.ts | ✅ OK | 0 |
| web/src/scenarios/space-trip/launch.test.ts | ✅ OK | 0 |
| web/src/scenarios/space-trip/duration.ts | ⚠️ Issues | 1 (L-5, optional) |
| web/src/scenarios/space-trip/duration.test.ts | ✅ OK | 0 |
| web/src/i18n/en.json | ⚠️ Issues | 1 (L-4) |
| web/tests/space-trip.spec.ts | ⚠️ Issues | 1 (L-3) |
| web/package.json / package-lock.json | ✅ OK | 0 |

## Findings

### 🔴 Critical

No critical findings.

### 🟠 High

**H-1 — Failed Motion import leaves Launch stuck and rejects unhandled** (`web/src/components/space-trip/LaunchView.tsx:40-55`, `onClick={() => void launch()}` at line 105)

`launch()` sets `running = true` and then awaits `import("motion")` with no `try/catch`. `void` discards the promise, so a rejection becomes an unhandled promise rejection. After a rejection, `aria-busy` stays `true` for good, the clocks stay at "0 seconds" and the ship never moves. Pressing Launch again retries the same failing import. Two failures are realistic on a static Cloudflare host:
- A tab opened before a deploy requests a hashed chunk that no longer exists (404).
- A flaky or offline mobile connection. P-6 requires the site to work offline after the first visit, and this chunk is fetched only on the first Launch.

The rubric would make missing error handling Critical. I rate it High because the results card is unaffected and only the presentation breaks.

Suggested fix: fall back to the end state, the same as reduced motion.

```ts
setProgress(0);
setRunning(true);
let animate: typeof import("motion").animate;
try {
  ({ animate } = await import("motion"));
} catch {
  setProgress(1);
  setRunning(false);
  return;
}
```

A unit or e2e test is optional. At minimum, the fallback should not leave `aria-busy="true"`. A Playwright `page.route("**/es.*.js", r => r.abort())` can cover it.

### 🟡 Medium

**M-1 — Race while the Motion chunk is loading** (`LaunchView.tsx:37-55`)

`controls.current` is assigned only after the `await`. Two things go wrong while the first import is still pending:
- **Double tap** (common on mobile): both calls skip `controls.current?.stop()` because `controls.current` is still `undefined`, so two animations start. The first one's controls are overwritten and can no longer be stopped. Both write `setProgress`, and the first `onComplete` sets `running = false` while the second animation is still playing.
- **Unmount**: the cleanup `useEffect(() => () => controls.current?.stop(), [])` runs while `controls.current` is still `undefined`. The animation then starts after unmount and calls `setProgress` on an unmounted component.

Suggested fix: use a run token and a mounted flag.

```ts
const runId = useRef(0);
// in launch():
const id = ++runId.current;
const { animate } = await import("motion");
if (id !== runId.current) return; // superseded by a newer Launch or by unmount
// cleanup: useEffect(() => () => { runId.current++; controls.current?.stop(); }, []);
```

### 🟢 Low

**L-1 — Reduced-motion branch can leave `running` true** (`LaunchView.tsx:41-45`). `controls.stop()` does not fire `onComplete`. If an animation is running and the user enables reduced motion before pressing Launch again, the early `return` leaves `aria-busy="true"`. Add `setRunning(false)` in that branch.

**L-2 — `aria-busy` on a `<button>`** (`LaunchView.tsx:106`). `aria-busy` marks a region whose content is updating. On a button, assistive tech mostly ignores it. Consider moving it to the clocks container (`<div className="flex justify-around">`) and giving the e2e test its own hook, such as `data-running`.

**L-3 — Timing-sensitive e2e waits** (`web/tests/space-trip.spec.ts:206-207, 216`). The `{ timeout: 300 }` in the reduced-motion test may flake on a loaded CI runner. A missing animation is already proven by `data-progress="1"` on the very first assertion, so the default timeout would do. The fixed `waitForTimeout(1000)` in the launch test can become `await expect.poll(async () => Number(await ship.getAttribute("data-progress"))).toBeGreaterThan(0)`, followed by a `< 1` check.

**L-4 — Mixed US/UK spelling in en.json** (`web/src/i18n/en.json:58`). `launch_track_label` says "travelling", but the file uses US "traveler" elsewhere (lines 13, 14, 26, 41, 51, 52, 60). "metres" at line 32 is also UK, so the file has no consistent spelling standard yet. Pick one, e.g. "traveling".

**L-5 — `Intl.NumberFormat` built on every call** (`web/src/scenarios/space-trip/duration.ts:25`). During the animation, `formatDuration` runs twice per frame, about 360 constructions over 3 s. This is negligible on desktop and measurable on low-end phones. Optional: cache the formatter by `locale|unit|compact`.

## ✅ Positive Highlights

- **Motion loads only when needed (P-6).** It is imported dynamically on the first Launch, and the build shows a separate chunk that the page does not preload.
- **The journal decision is implemented consistently.** Results come from the already-memoized `result`. If the user changes inputs mid-flight, the clocks scale to the new result, and the e2e test checks that the final clock equals `result-earth` after switching to Mars.
- **Pure helpers keep the logic testable.** `handAngle`/`shipPosition` clamp progress. The traveler hand runs at `1/γ` and its sweep is naturally capped, which covers the techspec's "Known Risks" for huge values and is unit-tested with γ ≈ 1e12.
- **Physics invariant respected.** `LaunchView` contains no formula, only `progress × result`.
- **All strings come from `en.json`** (P-3, lint clean). The SVGs are labelled properly: the track uses `role="img"` with a localized label, the dial is `aria-hidden`, and each `figure` has a localized label.
- **`formatDuration(0)` fixed.** It now reads "0 seconds" instead of "0 microseconds", with a regression test.
- **Both e2e tests carry the grep tags** the criteria use (`reduced-motion` for AC-6).

## Standards Compliance

Standards source: CLAUDE.md, docs/CONSTITUTION.md (P-1…P-7), techspec.md, the ESLint config (incl. `i18next/no-literal-string`) and TypeScript `astro check`.

| Standard | Status |
|----------|--------|
| Project code conventions | ✅ |
| Lint / format (`npm run lint`) | ✅ 0 problems |
| Typecheck (`npm run check`) | ✅ 0 errors, 0 warnings (14 pre-existing hints) |
| Project language/runtime (TS/React 19, Astro island) | ✅ |
| P-1/P-2 (physics only via `web/src/physics`) | ✅ |
| P-3 (i18n, Intl) | ✅ (L-4 spelling only) |
| P-4 (URL state) / AC-3 | ✅ results visible without Launch |
| P-6 (lazy animation, 360 px) | ✅ lazy chunk; ⚠️ offline/stale-chunk path (H-1) |
| Error handling | ⚠️ H-1 |
| AC-6 (reduced motion) | ✅ `--grep reduced-motion` passes |
| Tests (`npm test`) | ✅ 328/328 |
| E2E (`npx playwright test`, own preview on 4329) | ✅ 21/21 |

## Recommendations

1. Fix H-1: catch the dynamic-import failure, fall back to the end state and reset `running`.
2. Fix M-1: use a run token so only the latest Launch animates, and nothing animates after unmount.
3. Add `setRunning(false)` to the reduced-motion branch (L-1).
4. Optionally address L-2…L-5: `aria-busy` placement, less timing-sensitive e2e waits, consistent spelling, cached formatter.

## Verdict

**APPROVED WITH OBSERVATIONS.** Task 5.0 meets its success criteria. The animation lasts about 3 s and never blocks input, and under reduced motion there is no animation and the results show at once. Its required e2e test is in place, and every check passes. The decision to keep results always visible is consistent with AC-3 and AC-6. H-1 is isolated and non-blocking because the results never depend on the animation. It is cheap to fix and should be resolved before task 6.0 or folded into it. M-1 can go in the same small change.
