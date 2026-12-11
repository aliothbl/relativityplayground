# Feature: infra

**Keywords:** cloudflare, workers, wrangler, workers-builds, preview, ci, github-actions, dns, domains
**Main files:**
  - web/wrangler.jsonc
  - web/.node-version
  - web/README.md
  - .github/workflows/web.yml
  - .github/workflows/python.yml
  - .github/workflows/docs-gate.yml
**Summary:** CI on GitHub Actions (python, web, docs-gate) and hosting on Cloudflare Workers static assets via Workers Builds, with a preview URL per PR.

## Specs for this feature
### Completed
- SPEC-20261211-0904-web-scaffold | 2026-12-11 | `53a28db` | Web scaffold: Astro + TS, i18n, theme, tests, CI
### Planned (future/)
- SPEC-20261211-0904-phase1-launch | Custom domains, .online 301, analytics, Lighthouse, production deploy check | Phase 1

## Current state
**Hosting:** Cloudflare Workers project `relativityplayground` (account subdomain `alioth-latour.workers.dev`), Git-connected to aliothbl/relativityplayground. Workers Builds settings: root `web`, build `npm run build`, deploy `npx wrangler deploy`, preview builds on with `npx wrangler preview`. `wrangler.jsonc` serves `./dist` as static assets (no Worker code), `not_found_handling: 404-page`, `workers_dev` and `preview_urls` true, empty `previews` block. PR previews: `https://<branch>-relativityplayground.alioth-latour.workers.dev`; Cloudflare posts a check and comment on each PR. Node 22 from `web/.node-version`.
**DNS:** relativityplayground.com and .online registered at GoDaddy, nameservers moved to Cloudflare on 2026-12-11 (.com active first; .online publishing). Custom domain and .online 301 are phase1-launch work.
**CI:** `web.yml` (lint, check, unit, Playwright smoke; on web/ changes), `python.yml` (3.11–3.13), `docs-gate.yml` (lint, audits; main gate fails while a SPEC is in docs/active/ — by design, passes after close).

## Active architectural decisions
- DEC-20261211-1338-workers-static [active] (SPEC-20261211-0904-web-scaffold) — host on Workers static assets (Workers Builds), not Pages: it is the dashboard's current flow and still free and static; `_redirects` works the same.

## Alternatives considered and rejected
- SPEC-20261211-0904-web-scaffold | Cloudflare Pages Git integration — rejected at 2026-12-11 13:38. The dashboard's "Create an app" flow now creates Workers; Pages offered nothing extra here.

## Gotchas
- SPEC-20261211-0904-web-scaffold | Error 1042 on workers.dev = Worker not enabled there (2026-12-11 13:38) — `workers_dev` in wrangler.jsonc only applies on a production `wrangler deploy`; the first time, enable workers.dev and Preview URLs by hand in Settings → Domains & Routes.
- SPEC-20261211-0904-web-scaffold | `wrangler preview` fails without a `previews` block in wrangler.jsonc (2026-12-11 13:38) — keep `"previews": {}`.
