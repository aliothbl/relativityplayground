# Journal — SPEC-20261211-0904

## SNAPSHOT (overwrite — MUST fit in the first 60 lines of the file)

**Last updated:** 2026-12-12 15:30
**Where I am:** activated on feat/phase1-launch. Already live and verified [x]: .com 200 over HTTPS, .online 301 with path and query kept, no Set-Cookie, a push to main deploys to Workers Builds (workers.dev 200), and library = website vectors. Production already serves today's build (og:image, registerSW, About).
**Next step:**
1. Lighthouse: add the pinned devDependency @lhci/cli; web/lighthouserc.json (collect.staticDistDir ./dist, numberOfRuns 3, URLs /en/, /en/space-trip/, /en/spacetime-fabric/, /en/about/; assert categories:performance and accessibility minScore 0.9, aggregationMethod median-run); script "lighthouse": "npm run build && lhci autorun"; locally CHROME_PATH = the Playwright chromium; add a step to .github/workflows/web.yml. Then `specctl verify`.
2. Cloudflare Web Analytics (cookieless): needs the user's dashboard (site token, or automatic setup on the zone). Ask the user, never commit a token (R.15). If the beacon goes in Base.astro, check that the no-cookie criterion still passes.
3. README animated GIF of the site (Playwright video → ffmpeg gif?) — scope IN.
4. Runbook (DNS, redirect rule, Workers Builds) in docs/features/web/shell.md (no credentials).
5. Usability (5 non-physicist testers, script + anonymised notes in evidence/) is MANUAL by the user: prepare evidence/tester-script.md, then ask.
**Last decision:** 15:24: donation criterion moved to site-donate (user: "phase1-launch"). 15:29: `npx lhci` was a placeholder npm package (false PASS, reverted, see LOG).
**Current blocker:** none (analytics and testers need the user)
**On resume, read:** main.md; this SNAPSHOT

## LOG (append-only — NEVER edit old entries)
<!-- types: activation discovery decision attempt blocker unblock refactor note completion | new entry: specctl log -->

## 2026-12-12 15:25 — [activation] SPEC activated (branch feat/phase1-launch, base main)

## 2026-12-12 15:25 — [decision] Donation criterion moved to site-donate; no longer depends on it

User (2026-12-12 15:24): "phase1-launch". This answered option 2: start phase1-launch now, remove its dependency on site-donate, and move the "Donation links resolve" criterion to SPEC-20261212-1448-site-donate (now its live-site criterion). The program DAG is updated.
⎿ commit c23f306+dirty · 4 files changed, 3 insertions(+), 72 deletions(-)

## 2026-12-12 15:27 — [note] verify: 6/6 criteria passed (commit `c23f306`)

- PASS: `https://relativityplayground.com/en/` answers 200 over HTT…
- PASS: .online answers 301 to the same path on .com | verify: `cur…
- PASS: No page sets a cookie | verify: `! curl -sI https://relativ…
- PASS: Lighthouse mobile performance and accessibility ≥ 90 (media…
- PASS: A push to `main` deploys the site to Cloudflare production …
- PASS: Library results match the website in CI on `main` (Phase 1 …

## 2026-12-12 15:32 — [attempt] Criterion 4 false PASS: npx lhci ran an unrelated npm package

`npx lhci autorun` (the original verify) resolved to the npm package `lhci` 4.1.2 ("placeholder anupamas0x1"), not Lighthouse CI (`@lhci/cli`). It printed "Hello, this is AnupamAS01!" and exited 0, so the verify gate marked the criterion [x]. I inspected the code: one console.log, no install scripts, no dependencies, so it was harmless. The npx cache dir was deleted.
Correction: criterion 4 is back to [ ]. Its verify is now `cd web && npm run lighthouse`, a pinned @lhci/cli devDependency with lighthouserc (3 runs, mobile, perf+a11y ≥ 0.9). The criterion text is unchanged.
Lesson: never `npx <bare-name>` for a scoped tool; pin it as a devDependency.
⎿ commit c23f306+dirty · 4 files changed, 3 insertions(+), 72 deletions(-)
