# Review: Task 02 - Page, island skeleton, messages and URL sync

**Reviewer:** AI Code Reviewer
**Date:** 2026-12-11
**Task file:** 02_task.md
**Review cycle:** 1/3
**Status:** APPROVED WITH OBSERVATIONS

## Summary

Commit b47eeba adds the `/<locale>/space-trip/` page, the `SpaceTrip` island, a typed `labels.ts` lookup, the scenario messages in `en.json`, the home link, and a Playwright `url-state` suite. None of the task's files changed after the commit (the later commit fd3b1c2 only touches task 1.0 modules), so the review covers the branch HEAD.

The island follows the techspec. The server renders `DEFAULT_STATE`. The island reads `location.search` after hydration, so the server and client markup match. It writes the state back with `history.replaceState`, and every number comes from `computeTrip`/`formatDuration`. All text comes from Paraglide messages. Lint, typecheck, unit tests and the Playwright suite all pass.

The code has no Critical or High findings. The observations are:

- The speed readout rounds low speeds to "0% of light speed".
- The "no new history entry" success criterion is deferred to task 3.0, but `03_task.md` does not record it yet.
- The url-state tests could assert more of the "same results" part of AC-3.

## Files Reviewed

| File | Status | Findings |
|------|--------|----------|
| web/src/components/space-trip/SpaceTrip.tsx | ⚠️ Issues | 2 (Medium M-1, Low L-1, L-2) |
| web/src/scenarios/space-trip/labels.ts | ✅ OK | 1 (Low L-3) |
| web/src/i18n/en.json | ✅ OK | 0 |
| web/src/pages/[locale]/space-trip/index.astro | ✅ OK | 1 (Low L-4) |
| web/src/pages/[locale]/index.astro | ✅ OK | 0 |
| web/tests/space-trip.spec.ts | ⚠️ Issues | 2 (Medium M-2, M-3) |

## Findings

### 🔴 Critical

No critical findings.

### 🟠 High

No high findings.

### 🟡 Medium

**M-1: The speed readout shows "0% of light speed" at everyday speeds**
`SpaceTrip.tsx:39-41`, `web/src/lib/format.ts:13-15`

`formatPercent(1 - state.gap, locale)` uses `maximumFractionDigits: 4`. I checked the output with Node `Intl`:

- The "fastest car" stop (β ≈ 4.54e-7) formats as `0%`.
- The slider minimum (β = 1e-7) formats as `0%`.
- Parker (β ≈ 6.4e-4) formats as `0.064%`, which is fine.

So a shared URL with `g=0.9999995463` shows "0% of light speed" next to a finite Earth time. That reads as a contradiction. P-4 also requires the readout to reproduce what the sender saw, and "0%" does not distinguish the car from β = 1e-7. Task 3.0's live slider readout will reuse this formatter, so fix it once now.

Suggested fix: switch to significant digits when β is small. Keep the current format near c, where the fraction digits carry the 9s.

```ts
export function formatSpeedPercent(beta: number, locale: Locale): string {
  return beta < 0.01
    ? formatNumber(beta, locale, { style: "percent", maximumSignificantDigits: 3 })
    : formatPercent(beta, locale);
}
```

Add a unit test with the car stop, `1e-7`, `0.5` and `1 - 1e-6`.

**M-2: The "no new history entry" success criterion is deferred, but the deferral is not recorded in the task that inherits it**
`02_task.md` § Success Criteria; `03_task.md`

The criterion "Changing state updates the URL without new history entries" cannot be tested yet because no control changes the state. Moving the check to task 3.0 is reasonable. However, the move is only in the uncommitted journal SNAPSHOT ("add no-new-history e2e"). `03_task.md` does not list it, so the check could be lost.

Add it to `03_task.md`, for example as subtask 3.5: "e2e: dragging the slider/changing destination updates `g`/`d` in the URL and `history.length` stays unchanged". Record it as a `decision` in the journal. Under CLAUDE.md R.6.2, the caller should confirm that this intra-SPEC move does not need explicit user acceptance.

**M-3: The url-state tests check the inputs more thoroughly than the "same results" part of AC-3**
`web/tests/space-trip.spec.ts:11-28`

- Test 1 asserts Earth time but not traveler time.
- Test 2 ("survive a reload") asserts only the destination text and the URL params after the reload. It does not check that the speed and both durations are the same before and after the reload.

AC-3 says "restores every input **and the same results**". The tests should prove it directly. Read `result-earth`/`result-traveler` (and `summary-speed`) before the reload and compare them after the reload. Add a traveler assertion to test 1. Task 4.0 will extend this with the results card, but the readout already exists, so the assertions cost nothing now. Also wait for `data-loaded="true"` after `page.reload()`, as `open()` does.

### 🟢 Low

- **L-1** `SpaceTrip.tsx:13-20`: on a shared link, the server-rendered default (Proxima, 50%) is visible until hydration and then switches to the URL state. Without JS, or for crawlers, the page always shows the default. This follows from the static-site design and avoids hydration mismatches. Consider marking the readout `aria-busy={!loaded}` and dimming it (or rendering placeholders) until it loads, so screen readers and users do not see a wrong scenario for a moment. This matters more once task 4.0's results card arrives.
- **L-2** `SpaceTrip.tsx:25-26`: `url.search = encodeState(state).toString()` drops any other query parameter. That is consistent with P-5 (no tracking params needed), but if this is intentional, add a one-line comment.
- **L-3** `labels.ts`: the header says the mapping is "typed and testable", but there is no test. A small Vitest table test would catch a wrong message key in a later refactor: each `DestinationId` gives a non-empty, distinct name, and `{kind:"custom",value:12,unit:"ly"}` gives "12 light-years". The exhaustive `switch` without a `default` is good. TypeScript enforces the return type.
- **L-4** `space-trip/index.astro:17`: the title separator `·` is hard-coded in a template literal. The lint rule does not catch it because it is not JSX. It is punctuation, but P-3 is strict ("no hard-coded user-facing string"), and some locales order or separate titles differently. Consider a `page_title` message such as `"{page} · {site}"` for later scenario pages.
- **L-5** (process) The commit also contains the cycle-1 `01_task_review.md`, and task 2.0 was committed before task 1.0's fixes (fd3b1c2). The files do not overlap, so nothing broke. Keep review artifacts and task code in separate commits so the history maps one commit to one task.
- **L-6** (docs) The techspec and journal say DEC-20261211-1338-islands-get-props is superseded for rich islands, but `docs/features/web/shell.md:25` still lists it as `[active]`. Update it at SPEC close.

## ✅ Positive Highlights

- The URL is read in a post-hydration effect, with a `loaded` guard so `replaceState` never writes the default over a shared URL before decoding. This is careful and correct.
- `replaceState` keeps the path and hash through `new URL(location.href)`, and the URL is re-encoded to canonical form, so an invalid link self-heals (`d=pluto&g=7` → `d=proxima`). The e2e test covers this.
- All computation goes through `computeTrip` (invariant held), and with the task 1.0 C-1 fix, no decodable URL can make the island throw.
- `labels.ts` keeps message lookups out of the component with an exhaustive `switch`. The Paraglide-in-island decision is documented in the techspec and journal.
- The tests wait for hydration (`astro-island[ssr]` count 0) and for `data-loaded`, as the techspec asks. Titles carry the `url-state` tag that the AC-3 verify command greps for.
- The messages are clear and short. `home_intro` dropped "coming soon" as the techspec asked. The CTA contrast is about 6.3:1 (white on `#4f46e5`).

## Standards Compliance

Standards source: docs/CONSTITUTION.md (P-1…P-7), CLAUDE.md, web ESLint config (incl. i18next/no-literal-string), techspec.md

| Standard | Status |
|----------|--------|
| Project code conventions | ✅ |
| Lint (`npm run lint`) | ✅ exit 0 |
| Typecheck (`npm run check`) | ✅ 0 errors, 0 warnings (14 hints, pre-existing) |
| Unit tests (`npm test`) | ✅ 302/302 |
| E2E (`npx playwright test`) | ✅ 8/8 (4 new space-trip tests, 360×740 Pixel 7) |
| P-1/P-2: physics only via `web/src/physics` | ✅ |
| P-3: text in en.json, numbers via Intl | ✅ (L-4 minor) |
| P-4: URL state restored on load | ✅ (M-1: the readout loses information at low speed; M-3: test depth) |
| P-5: no storage beyond the URL | ✅ |
| P-6: renders at 360 px | ✅ (tests run at 360×740; overflow and axe checks for this page are planned in task 6.0) |
| Techspec: replaceState, client:load, locale prop | ✅ |
| Task success criterion "no new history entries" | ⚠️ deferred to 3.0 but not recorded there (M-2) |

## Recommendations

1. M-1: format small β with significant digits, add unit tests, and reuse the formatter in task 3.0's slider readout.
2. M-2: add the no-new-history e2e test to `03_task.md` and log the decision.
3. M-3: assert speed, Earth and traveler before and after the reload, and add the traveler assertion to test 1.
4. The Low items are optional. L-1 is worth handling together with the results card in task 4.0.

## Verdict

**APPROVED WITH OBSERVATIONS.** The page, island, messages, URL sync and home link match the techspec. All checks pass, and there are no Critical or High findings. Fix M-1 before or during task 3.0, since that task reuses the formatter. M-2 is a bookkeeping step so the deferred success criterion is not lost. M-3 makes the AC-3 test match its wording.
