# Review: Task 06 - Accessibility and 360 px pass, full scenario suite

**Reviewer:** AI Code Reviewer
**Date:** 2026-12-11
**Task file:** 06_task.md
**Review cycle:** 1/3
**Status:** APPROVED

## Summary

Commit `f3e728d` adds `@axe-core/playwright` (dev, ^4.14.1, lockfile updated) and one parametrised Playwright test, `a11y: …` (light and dark), in `web/tests/space-trip.spec.ts`. It runs with reduced motion at 360×740 and scans three states: the default page, an invalid custom distance (with the alert showing), and a round trip to Andromeda at 99.9999% with ages 150 after Launch. Each scan asserts zero serious/critical axe violations and `scrollWidth - clientWidth <= 0`. The task also updates `web/README.md` with the Space Trip layout and the acceptance-tag grep line. The scan found nothing, so no layout fixes were needed (6.2 is a no-op). That matches the caller's sanity check: 44 passing rules on the dark page, and an injected low-contrast paragraph is caught as `color-contrast: serious`.

The test is small and readable, and its failure messages name the state, rule, impact and node targets, so a regression is easy to diagnose. All success criteria are met. There are only optional Low hardening notes.

## Verification run (this review)

| Check | Result |
|---|---|
| `npm test` (Vitest) | 11 files, 328 tests passed |
| `npm run check` (astro check) | 0 errors, 0 warnings (14 hints, pre-existing) |
| `npm run lint` (ESLint incl. i18next/no-literal-string) | clean |
| `npx playwright test` (own preview on :4329) | 25/25 passed (smoke 4 + space-trip 21) |
| AC-1 `--grep proxima` | 1 passed |
| AC-2 `--grep near-c` | 3 passed |
| AC-3 `--grep url-state` | 8 passed |
| AC-4 `--grep twin` | 1 passed |
| AC-5 `--grep a11y` | 2 passed (light, dark) |
| AC-6 `--grep reduced-motion` | 1 passed |

The dev server on :4400 was left alone. My own :4329 preview was stopped afterwards.

I also ran an extra probe (a script in the scratchpad, not added to the repo) at 360×740 with reduced motion, after Launch. It covered the worst case for overflow, which the test does not include: `d=custom&dist=1e11&unit=ly&g=0.9999999&rt=1&ta=150&wa=150`. That gives "2,000,000 trillion years" and a twin summary with 19-digit ages. It also covered Andromeda at the slowest speed. Overflow was 0 in every case.

## Files Reviewed

| File | Status | Findings |
|------|--------|----------|
| web/tests/space-trip.spec.ts (a11y block, l. 246–272) | ✅ OK | 3 Low |
| web/package.json | ✅ OK | 0 |
| web/package-lock.json | ✅ OK | 0 |
| web/README.md | ✅ OK | 0 |

## Findings

### 🔴 Critical

No critical findings.

### 🟠 High

No high findings.

### 🟡 Medium

No medium findings.

### 🟢 Low

**L-1: The dark-theme run does not check that the dark theme was applied** (`web/tests/space-trip.spec.ts:250`). The theme is chosen indirectly through `localStorage.setItem("theme", t)`, which the pre-paint script in the layout reads. If that key or script changes, the `(dark)` test would quietly scan the light theme and still pass. Dark-mode contrast would then have no coverage. Fix: after `await open(page);` add
```ts
await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
```

**L-2: The scanned states are not confirmed before each scan** (l. 265–270). The scan runs right after `fill("-1")` and after the Launch `click()`. Both updates are currently synchronous: React flushes discrete events, and the reduced-motion branch of `LaunchView.launch()` calls `finish()` synchronously. So today the scans do see the intended states. If either update becomes async later, the test would scan the previous state and still pass. Fix: wait for each state explicitly:
```ts
await expect(page.getByRole("alert")).toBeVisible();            // before scan("custom distance, invalid")
await expect(page.getByTestId("launch-ship")).toHaveAttribute("data-progress", "1"); // before the last scan
```

**L-3: The "longest numbers" state is not the longest** (l. 268, label l. 270). Andromeda at 99.9999% gives "5.07 million years" and ages "7,325 / 5,074,155". The longest strings the UI can show come from the largest custom distance at the slowest speed. With `?v=1&d=custom&dist=100000000000&unit=ly&g=0.9999999&rt=1&ta=150&wa=150` the page shows "2,000,000 trillion years" and a twin summary with 19-digit numbers. The probe above shows that case has no overflow today, so nothing is broken. But the overflow regression guard for AC-5 does not cover the true worst case. Fix: add this URL as a fourth scanned state, or rename the label (e.g. "round trip near c, after launch").

## ✅ Positive Highlights

- It goes beyond the AC: both themes, an error state (`aria-invalid` plus `role="alert"`) and a post-Launch state are scanned, not just the initial render.
- The failure output is easy to act on: `state: rule (impact) selectors` in one `toEqual([])` diff.
- Reduced motion is used so the post-Launch scan is deterministic without sleeps, which reuses the AC-6 path.
- The caller checked that the test can fail (an injected contrast violation is caught), so the scan is not vacuous.
- The test title has the exact `a11y` tag, so the main.md verify command matches it.
- The README now documents where the scenario's pure logic and UI live, the `v=1` URL contract and the per-tag grep. Its statements are accurate: Motion is loaded only inside `launch()`, and never under reduced motion.
- The dependency matches techspec § Technical Dependencies (dev-only `@axe-core/playwright`).

## Standards Compliance

Standards source: CLAUDE.md, docs/CONSTITUTION.md (P-1…P-7), the project's ESLint config (incl. `i18next/no-literal-string`), techspec.md § E2E Tests.

| Standard | Status |
|----------|--------|
| Project code conventions (test style matches the existing spec: `open()` helper, testids, hydration wait) | ✅ |
| Lint / format | ✅ |
| Project language/runtime (TypeScript strict, no `any`; `as const` theme tuple) | ✅ |
| Techspec § E2E Tests (tags, `@axe-core/playwright`, serious/critical threshold, hydration wait) | ✅ |
| Accessibility (AC-5: 0 serious/critical, no horizontal scroll at 360×740) | ✅ |
| Tests (unit + full e2e + six AC verify commands) | ✅ |

## Recommendations

1. (Optional) Assert `data-theme` before scanning (L-1). This is the most valuable of the three, because without it the dark run could pass while scanning the light theme.
2. (Optional) Wait for each scanned state before scanning (L-2).
3. (Optional) Add the true worst-case URL as a scanned state, or rename the label (L-3).

## Verdict

**APPROVED.** All Task 6.0 success criteria are met: zero serious/critical axe violations, no horizontal scroll at 360 px, and all six acceptance-criteria verify commands pass. The full unit suite, typecheck, lint and the 25-test e2e suite are green. The three Low items are optional hardening of the regression guard and do not block. The caller can tick 6.x and the AC verify results.
