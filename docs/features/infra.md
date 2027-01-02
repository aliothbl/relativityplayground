# Feature: infra

**Keywords:** cloudflare, workers, wrangler, workers-builds, preview, ci, github-actions, dns, domains, deploy
**Arquivos principais:** web/wrangler.jsonc, web/.node-version, web/README.md, .github/workflows/web.yml, .github/workflows/python.yml, .github/workflows/docs-gate.yml
**Resumo:** CI on GitHub Actions (python, web, docs-gate) and hosting on Cloudflare Workers static assets via Workers Builds, with a preview URL per PR.

## Regras vigentes

- **registrar-godaddy-holds-both-domains** — *Registrar:* GoDaddy holds both domains; the only setting there is the nameservers (Cloudflare's pair, shown on each zone's Overview). Renewals happen at GoDaddy.
- **worker-workers-pages-relativityplayground-relati** — *.com → the Worker:* Workers & Pages → `relativityplayground` → Settings → Domains & Routes → Custom domain `relativityplayground.com`. Cloudflare creates the proxied DNS record and the edge certificate itself; do not add an A/CNAME by hand. `www.relativityplayground.com` answers 301 → `https://relativityplayground.com/` (path kept).
- **online-online-zone-proxied-placeholder** — *.online → .com:* in the .online zone, proxied placeholder DNS records for the apex and `www` (they only need to exist so the edge sees the request; no origin), plus a redirect rule. The behavior is verified; the exact dashboard form was not recorded, so this is the recipe to recreate it: Rules → Redirect Rules, "redirect from one domain to another", match all requests on the zone, dynamic target `concat("https://relativityplayground.com", http.request.uri.path)`, status 301, **preserve query string** on. Check: `curl -sI 'https://relativityplayground.online/en/?x=1'` → `301` with `location: https://relativityplayground.com/en/?x=1`.
- **canonical-host-astro-config-mjs** — *Canonical host:* `site: "https://relativityplayground.com"` in astro.config.mjs drives the `<link rel="canonical">`, og:url and the OG image URLs; .com is the only canonical host.
- **deploy-push-main-relativityplayground-deployment** — *Deploy:* a push to `main` runs Workers Builds (root `web`, `npm run build`, `npx wrangler deploy`), which updates the custom domain and the workers.dev URL together. Rollback: Workers & Pages → `relativityplayground` → Deployments → pick an earlier one → Rollback.
- **checks-after-any-change-phase1** — *Checks after any change:* the phase1-launch acceptance commands (`.com/` 200 over HTTPS, the .online 301 above, no `set-cookie`, the workers.dev URL serves `/`); since SPEC-20261213-1734-i18n-en-unprefixed also `.com/en/space-trip/?v=1&d=mars` → 301 Location `/space-trip/?v=1&d=mars` (`web/public/_redirects`, served by Workers static assets).
- **https-only-ssl-tls-edge** — *HTTPS only:* SSL/TLS → Edge Certificates → Always Use HTTPS is **on** in the .com zone (set 2026-12-12 via the API: `PATCH /zones/<zone id>/settings/always_use_https {"value":"on"}` with a short-lived token scoped to Zone Settings:Edit on this zone; no token is kept in the repo). `http://relativityplayground.com/en/?x=1` → 301 `https://relativityplayground.com/en/?x=1`.
- **analytics-cloudflare-web-analytics-automatic** — *Analytics:* Cloudflare Web Analytics (cookieless), **automatic setup** for both relativityplayground.com and .online (enabled 2026-12-11; dashboard: Analytics & Logs → Web Analytics). Cloudflare's edge injects the beacon `<script src="https://static.cloudflareinsights.com/beacon.min.js/…" data-cf-beacon='{"token":…}'>` into HTML for browser requests only (a bare `curl` does not get it; send a browser User-Agent + `Accept: text/html`); no snippet in the repo. Each page view posts to `/cdn-cgi/rum` (204). Verified 2026-12-13: beacon 200, rum 204, zero cookies in the browser context and empty `document.cookie` (P-5 holds). .online only redirects, so it records 0 views.

## Decisões arquiteturais ativas

- **workers-static** — host on Workers static assets (Workers Builds), not Pages: it is the dashboard's current flow and still free and static; `_redirects` works the same. (SPEC-20261211-0904-web-scaffold)

## Gotchas

- **error-1042-workers-dev-worker** — Error 1042 on workers.dev = Worker not enabled there: `workers_dev` in wrangler.jsonc only applies on a production `wrangler deploy`; the first time, enable workers.dev and Preview URLs by hand in Settings → Domains & Routes. (SPEC-20261211-0904-web-scaffold)
- **wrangler-preview-fails-without-previews** — wrangler preview fails without a previews block in wrangler.jsonc: keep `"previews": {}`. (SPEC-20261211-0904-web-scaffold)
- **gate-antes-do-merge** — docs-gate refuses a PR whose SPEC is still open, so a proof that only exists after the merge (a check on production) blocks the PR that would publish it; agree with the owner on how to prove it before writing it in the contract (SPEC-20270102-1728)

## Alternativas consideradas e rejeitadas

- **cloudflare-pages-git-integration** — Cloudflare Pages Git integration: The dashboard's "Create an app" flow now creates Workers; Pages offered nothing extra here. (SPEC-20261211-0904-web-scaffold)

## Estado atual

**Hosting:** Cloudflare Workers project `relativityplayground` (account subdomain `alioth-latour.workers.dev`), Git-connected to aliothbl/relativityplayground. Workers Builds settings: root `web`, build `npm run build`, deploy `npx wrangler deploy`, preview builds on with `npx wrangler preview`. `wrangler.jsonc` serves `./dist` as static assets (no Worker code), `not_found_handling: 404-page`, `workers_dev` and `preview_urls` true, empty `previews` block. PR previews: `https://<branch>-relativityplayground.alioth-latour.workers.dev`; Cloudflare posts a check and comment on each PR. Node 22 from `web/.node-version`.
**DNS:** relativityplayground.com and .online registered at GoDaddy, nameservers moved to Cloudflare on 2026-12-11. Both zones are active on Cloudflare (NS jacob/deborah.ns.cloudflare.com).

**Runbook — production domains (SPEC-20261211-0904-phase1-launch; no credentials here).** State observed on 2026-12-12 with dig/curl:
**CI:** `web.yml` (lint, check, unit, Playwright smoke; on web/ changes), `python.yml` (3.11–3.13), `docs-gate.yml` (lint, audits; main gate fails while a SPEC is in docs/active/ — by design, passes after close).
