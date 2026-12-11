# Review: Task 03 - Launch

**Reviewer:** AI Code Reviewer
**Date:** 2026-12-11
**Task file:** 03_task.md
**Review cycle:** 1/3
**Status:** APPROVED WITH OBSERVATIONS

## Summary

Commit `9033012` launches Spacetime Fabric. It adds a second home section that links to `/<locale>/spacetime-fabric/` and removes the page's `noindex` prop along with the "unlisted" HTML comment. The "Why?" drawer gets "The Analogy view" section, placed after "Where the rubber sheet misleads". The `noindex` e2e test is replaced by `launch` and `why` tests, and `docs/features/web/scenarios.md` is updated: summary, files, Analogy-view state, decision DEC-…-1946 marked superseded, a new decision and two gotchas.

The launch is complete and correct. The built `dist/en/spacetime-fabric/index.html` has no robots meta, `dist/en/index.html` links the page, and no "unlisted/noindex" wording is left in code. The `Base.astro` `noindex` prop stays as a generic, documented capability. That is fine. The main.md "Why?" item (gravity explaining gravity; space vs time curvature) is covered by the existing `fabric_why_sheet` text plus the new Analogy section.

The remaining observations are in the feature doc. One test-tag list still names the removed `noindex` test. The badge description predates the 734ec00 change. A small useful gotcha is missing. None of these block the task.

## Files Reviewed

| File | Status | Findings |
|------|--------|----------|
| web/src/pages/[locale]/index.astro | ✅ OK | 0 |
| web/src/pages/[locale]/spacetime-fabric/index.astro | ✅ OK | 0 |
| web/src/components/fabric/FabricWhy.tsx | ✅ OK | 0 |
| web/src/i18n/en.json | ✅ OK | 1 (Low) |
| web/tests/fabric.spec.ts | ✅ OK | 2 (Low) |
| docs/features/web/scenarios.md | ⚠️ Issues | 2 (Medium), 1 (Low) |
| web/src/layouts/Base.astro (context, unchanged) | ✅ OK | 0 |

## Findings

### 🔴 Critical

No critical findings.

### 🟠 High

No high findings.

### 🟡 Medium

**M1. The feature doc still lists a `noindex` test that no longer exists.**
`docs/features/web/scenarios.md:39`: "`fabric.spec.ts`: … `a11y` (light + dark, 360 px), `noindex`; `launch` (home link, no robots meta), `why`". This commit deleted the `noindex` test, and `launch` now asserts the opposite. This is the leftover "noindex" wording the task was meant to remove. A future session reading L1 memory could think the page is still meant to be hidden.
Fix: drop `` `noindex`; `` so the line reads "… `a11y` (light + dark, 360 px); `launch` (home link, no robots meta), `why`; …".

**M2. The badge description in the feature doc is out of date against HEAD.**
`docs/features/web/scenarios.md:37` says "a persistent "Analogy: a picture, not real geometry" badge **over** both renderers". Since `734ec00`, the badge is a caption **above** the scene, so it never hides a ball (`SpacetimeFabric.tsx` ~170–178, review H1 of task 2). The same line says Analogy "shows … why Real shape keeps one object". The `view-hint` now appears under the toggle in **both** views. The feature doc is task 3's deliverable and should describe the code being merged.
Fix: "Invariant: a persistent "Analogy: a picture, not real geometry" caption above both renderers (never on the scene, so it cannot hide a ball); the scene's aria-label says analogy." Also: "a hint under the toggle (both views) says why Real shape keeps one object."

### 🟢 Low

**L1. Missing gotcha for the URL throttle (feature doc).** `SpacetimeFabric.tsx:36,69-80` throttles `history.replaceState` to 400 ms because Safari throws after about 100 calls in 30 s during drags. This is exactly the kind of cross-scenario gotcha the feature doc collects; Space Trip sliders write the URL the same way. Suggest adding: "`history.replaceState` on every pointer move throws in Safari (~100 calls / 30 s) — throttle URL writes (fabric: 400 ms)." The current-state bullet could also mention "URL writes throttled to 400 ms".

**L2. The `launch` tag collides with Space Trip's `launch` tests.** `fabric.spec.ts:214` vs `space-trip.spec.ts:212,229,238,250`. `--grep launch` runs both groups. No AC `verify:` uses this tag, so nothing breaks. If a tag is ever needed in a `verify:` line, a distinct name (e.g. `fabric-launch`) would avoid that.

**L3. The `why` test checks only half of the main.md item.** `fabric.spec.ts:222-229` checks "gravity to explain gravity" but not the space-vs-time point that main.md IN also names. Optional: `await expect(drawer).toContainText("time running slower");`.

**L4. The page meta description does not mention the Analogy view.** Now that the page is indexable, `fabric_description` (`en.json:108`) is the search snippet, and it describes only the real shape. Optional: append ", and compare it with the familiar rubber-sheet picture."

## ✅ Positive Highlights

- The launch is minimal and clean. The `Base` prop is removed rather than set to `false`, the stale "unlisted" comment goes too, and the `Base.astro` capability is kept and documented as such in the superseded decision.
- The `launch` e2e test goes through the real user path (click the home link, then assert URL, no robots meta and a loaded island). That is more meaningful than checking the meta alone.
- The home section reuses the existing CTA styling, adds a `data-testid` for a stable selector, and uses an `h2` under the single `h1`, so the heading order is correct.
- The "Why?" Analogy copy is accurate against `analogy.ts`: softened Newtonian potential, additive wells, not to scale, no clock-rate colors. It reinforces the main.md invariant.
- In the feature doc, DEC-…-1946 is marked `[superseded]` with the reason instead of being deleted, and the emptied "Planned" entry is removed. Analogy constants (ε 0.25, K 0.07, 65² frame samples, 32² cells, shade floor 0.35, 2-decimal rounding, additive `view=`/`a=` URL keys) match the code.

## Standards Compliance

Standards source: CLAUDE.md, docs/RULES.md, ESLint + Prettier (120 columns, per the feature gotcha), established style of the touched modules.

| Standard | Status |
|----------|--------|
| Project code conventions | ✅ |
| Lint / format (`npm run lint`) | ✅ clean |
| Typecheck (`npm run check`) | ✅ 0 errors, 0 warnings (18 pre-existing hints) |
| i18n (all copy through Paraglide `m.*`) | ✅ |
| SEO (no robots meta, canonical from `Base`, home link in built HTML) | ✅ |
| Accessibility (heading order, link text) | ✅ |
| Feature memory accuracy (R.7) | ⚠️ M1, M2 |
| Tests | ✅ Vitest 673/673; Playwright `fabric.spec.ts` + `smoke.spec.ts` 17/17 against a private build on port 4392 |

## Recommendations

1. Fix M1: remove the stale `noindex` tag from the `fabric.spec.ts` test list in `docs/features/web/scenarios.md:39`.
2. Fix M2: describe the badge as a caption above the renderers and the view hint as shown in both views (`scenarios.md:37`).
3. Optional: add the Safari `replaceState` throttle gotcha (L1), extend the `why` test to the space-vs-time sentence (L3), and mention the Analogy view in the meta description (L4).

## Verdict

APPROVED WITH OBSERVATIONS. The launch works and is verified in the built output and by e2e tests, and there are no Critical or High findings. M1 and M2 are small doc edits to `docs/features/web/scenarios.md`. They should land before the SPEC closes so the L1 feature memory matches the merged code.
