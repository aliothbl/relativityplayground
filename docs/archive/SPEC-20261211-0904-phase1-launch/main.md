# SPEC-20261211-0904: phase1 launch

**Status:** done
**Size:** M
**Owner:** @aliothbl
**Created:** 2026-12-11 09:04
**Activated:** 2026-12-12 15:25
**Completed:** 2026-12-13 08:43
**Paused at:** 2026-12-12 18:11 — User 2026-12-12 18:10: "pode pausar a SPEC" (option 2: pause and merge PR #20 now). Remaining: criterion 5 (5 non-physicist testers, manual, evidence/tester-script.md ready) and the Cloudflare Web Analytics scope item (user 16:00: "analytics vejo depois"; ask R.6.2 at close). Everything else done and verified.
**Resumed at:** 2026-12-13 08:25
**Final commit:** `d81a41d`
**Keywords:** launch, domains, dns, https, redirect, analytics, lighthouse, usability-test, readme-gif
**Features:** infra, web/shell
**Branch:** feat/phase1-launch-resume
**Program:** relativity-playground
**Workspace:** —
**Origin:** product spec `docs/product-spec.md` § Phase 1 (2026-12-11)
**Summary:** Ship Phase 1: relativityplayground.com live on HTTPS, relativityplayground.online 301-redirecting to .com with the path kept, cookieless analytics, Lighthouse mobile 90+ gate and a 5-tester usability check.

## Goal

Close Phase 1 against the product spec's "Done when" list: the site is public, fast, private and understandable by non-physicists.

## Scope

**IN:**
- Cloudflare DNS for both domains; .com as the Pages custom domain with HTTPS
- Redirect rule: `relativityplayground.online/*` → `https://relativityplayground.com/*`, 301, path and query kept
- Cloudflare Web Analytics (cookieless)
- Lighthouse CI in the web workflow, mobile profile, performance and accessibility ≥ 90 as a gate
- Usability check: the owner tests the guided tour and the twin result on the live site and approves them (amended 2026-12-13 08:41 from "5 non-physicist testers"; tester script kept in `evidence/` for a later study)
- README animated GIF of the site

**OUT:**
- LinkedIn launch post (personal promotion, outside the repo)
- Phase 2+ scenarios

## Invariants

- NEVER a Set-Cookie on any page (P-5)
- ALWAYS .com is the only canonical host (canonical link tags)

## Implementation

DNS and redirect configured in Cloudflare; their settings recorded as a short runbook in the feature doc (no credentials, R.15).

### Data model

| Entity | Fields / change |
|---|---|
| — | no data change |

## Risks

- Lighthouse score varies between runs — mitigation: median of 3 runs in CI.
- Testers' personal data in evidence — mitigation: first names or initials only.

## Success signals

- First real visitors complete a trip and some share links (analytics referrals), with no error reports about physics.

## Acceptance criteria

- [x] `https://relativityplayground.com/en/` answers 200 over HTTPS (2026-12-12 15:27, commit `c23f306`, verify: exit 0) | verify: `curl -sfo /dev/null -w '%{http_code}' https://relativityplayground.com/en/ | grep -q 200`
- [x] .online answers 301 to the same path on .com (2026-12-12 15:27, commit `c23f306`, verify: exit 0) | verify: `curl -sI https://relativityplayground.online/en/?x=1 | grep -iqE '^location: https://relativityplayground.com/en/\?x=1'`
- [x] No page sets a cookie (2026-12-12 15:27, commit `c23f306`, verify: exit 0) | verify: `! curl -sI https://relativityplayground.com/en/ | grep -iq '^set-cookie'`
- [x] Lighthouse mobile performance and accessibility ≥ 90 (median of 3) (2026-12-12 15:52, commit `d003f19`, verify: exit 0) | verify: `cd web && npm run lighthouse`
- [x] The owner tested the guided tour and the twin result on the live site and approved them | evidence: manual @aliothbl (2026-12-13 08:42, commit `e041f9b`, evidence: owner tested on the live site and approved: "Não, mas eu testei, esta bom mesmo" (2026-12-13 08:36))
- [x] A push to `main` deploys the site to Cloudflare production (Workers Builds) and the workers.dev URL serves `/en/` (2026-12-12 15:27, commit `c23f306`, verify: exit 0) | verify: `curl -sf https://relativityplayground.alioth-latour.workers.dev/en/ | grep -q "<html lang=\"en\""`
- [x] Library results match the website in CI on `main` (Phase 1 gate) (2026-12-12 15:27, commit `c23f306`, verify: exit 0) | verify: `cd python && uv run python -m relativity_playground.vectors --check && cd ../web && npx vitest run src/physics`
