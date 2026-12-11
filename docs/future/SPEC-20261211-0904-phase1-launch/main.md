# SPEC-20261211-0904: phase1 launch

**Status:** draft
**Size:** M
**Owner:** @aliothbl
**Created:** 2026-12-11 09:04
**Activated:** —
**Completed:** —
**Paused at:** —
**Final commit:** —
**Keywords:** launch, domains, dns, https, redirect, analytics, lighthouse, usability-test, readme-gif
**Features:** infra, web/shell
**Branch:** —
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
- Usability check: 5 non-physicist testers complete the guided tour and explain the twin result; script and anonymised notes in `evidence/`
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

- [ ] `https://relativityplayground.com/en/` answers 200 over HTTPS | verify: `curl -sfo /dev/null -w '%{http_code}' https://relativityplayground.com/en/ | grep -q 200`
- [ ] .online answers 301 to the same path on .com | verify: `curl -sI https://relativityplayground.online/en/?x=1 | grep -iqE '^location: https://relativityplayground.com/en/\?x=1'`
- [ ] No page sets a cookie | verify: `! curl -sI https://relativityplayground.com/en/ | grep -iq '^set-cookie'`
- [ ] Lighthouse mobile performance and accessibility ≥ 90 (median of 3) | verify: `cd web && npx lhci autorun`
- [ ] Donation links resolve | verify: `cd web && npx playwright test shell --grep donate-live`
- [ ] 5 non-physicist testers completed the tour and explained the twin result | evidence: manual @aliothbl
- [ ] A push to `main` deploys the site to Cloudflare production (Workers Builds) and the workers.dev URL serves `/en/` | verify: `curl -sf https://relativityplayground.alioth-latour.workers.dev/en/ | grep -q "<html lang=\"en\""`
- [ ] Library results match the website in CI on `main` (Phase 1 gate) | verify: `cd python && uv run python -m relativity_playground.vectors --check && cd ../web && npx vitest run src/physics`
