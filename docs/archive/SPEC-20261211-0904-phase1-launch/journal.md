# Journal — SPEC-20261211-0904

## SNAPSHOT (overwrite — MUST fit in the first 60 lines of the file)

**Last updated:** 2026-12-13 08:43
**Where I am:** resumed 08:24; 7/7 criteria [x]. Analytics verified live and cookieless (evidence/analytics-check.md, runbook in infra.md). Criterion 5 amended to owner approval (user 08:41 "Mudar o critério") and marked.
**Next step:** close, PR, merge after CI.
**Last decision:** 08:42 contract amend of criterion 5 (before → after in LOG).
**Current blocker:** none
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

## 2026-12-12 15:52 — [note] verify: 1/1 criteria passed (commit `d003f19`)

- PASS: Lighthouse mobile performance and accessibility ≥ 90 (media…

## 2026-12-12 15:58 — [completion] Lighthouse CI gate: mobile perf and a11y >= 90, median of 3

The real @lhci/cli 0.17.0 (GoogleChrome/lighthouse-ci) is a pinned devDependency. web/lighthouserc.json: staticDistDir ./dist, 3 runs per URL over /en/, /en/space-trip/, /en/spacetime-fabric/ and /en/about/, median-run assertions with categories:performance and categories:accessibility minScore 0.9. The reports go to web/.lighthouseci/ (gitignored). web/scripts/lighthouse.mjs points CHROME_PATH at the Playwright Chromium when it is unset. `npm run lighthouse` builds and then runs it. The web.yml step runs after e2e, on the dist built by the e2e web server.
Local medians: /en/ perf 1 a11y 1; space-trip perf 0.96 a11y 1; fabric 1/1; about 1/1. Criterion 4 verify PASS.
⎿ commit d003f19+dirty · 6 files changed, 2758 insertions(+), 33 deletions(-)

## 2026-12-12 17:07 — [completion] README GIF, production-domain runbook, tester script

⎿ commit aeb2e90+dirty · 4 files changed, 23 insertions(+), 11 deletions(-)

## 2026-12-12 17:12 — [discovery] PR #20 CI: Lighthouse passed in CI; Workers Builds preview failed

⎿ commit d5c0632

## 2026-12-12 17:52 — [discovery] Workers Builds failure: inlang plugins fetched from jsDelivr at compile time

⎿ commit 4dc2ab6+dirty · 3 files changed, 162 insertions(+), 3 deletions(-)

## 2026-12-12 18:06 — [note] Always Use HTTPS turned on in the .com zone (API)

⎿ commit 51a8589+dirty · 1 file changed, 1 insertion(+), 1 deletion(-)

## 2026-12-12 18:11 — [note] Paused: User 2026-12-12 18:10: "pode pausar a SPEC" (option 2: pause and merge PR #20 now). Remaining: criterion 5 (5 non-physicist testers, manual, evidence/tester-script.md ready) and the Cloudflare Web Analytics scope item (user 16:00: "analytics vejo depois"; ask R.6.2 at close). Everything else done and verified.

## 2026-12-13 08:25 — [unblock] Resumed (resume)

## 2026-12-13 08:29 — [note] Resumed; user answers on the two open items

Resumed 2026-12-13 08:24 on branch feat/phase1-launch-resume (user: "retoma a phase1-launch").
- Criterion 5 (testers): user answered "Já testei, vou passar" — waiting for the T1–T5 notes (initials only).
- Cloudflare Web Analytics: user answered "Implementar agora" — waiting for the user to enable it in the Cloudflare dashboard or save an API token to ~/.config/cf-token (not present now).
⎿ commit 560cd33+dirty · 4 files changed, 1 insertion(+), 189 deletions(-)

## 2026-12-13 08:33 — [completion] Cloudflare Web Analytics verified live, cookieless

User pasted the dashboard (08:32): "Ja estava ligado" — automatic setup on .com (42 views) and .online since 2026-12-11. Verified: beacon injected for browsers, beacon 200 + /cdn-cgi/rum 204 per page, zero cookies (evidence/analytics-check.md). Runbook line added to docs/features/infra.md. The analytics scope item is done; only criterion 5 (tester notes from the user) remains.
⎿ commit 560cd33+dirty · 5 files changed, 2 insertions(+), 189 deletions(-)

## 2026-12-13 08:42 — [decision] Contract amend: criterion 5 from 5 testers to owner approval

Before: "5 non-physicist testers completed the tour and explained the twin result" (Scope: usability check with 5 testers, anonymised notes in evidence/).
After: "The owner tested the guided tour and the twin result on the live site and approved them".
User quotes: 2026-12-13 08:36 "Não, mas eu testei, esta bom mesmo"; asked how to record it (accept incomplete / change the criterion / test later), answered 08:41 "Mudar o critério".
Correction of the 08:29 note: the answer "Já testei, vou passar" meant the owner's own test, not 5 testers; no tester notes exist. evidence/tester-script.md stays as an unused script.
⎿ commit e041f9b+dirty · 1 file changed, 2 insertions(+), 2 deletions(-)
