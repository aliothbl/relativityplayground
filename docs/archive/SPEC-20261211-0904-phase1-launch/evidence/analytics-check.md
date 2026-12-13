# Cloudflare Web Analytics — check (2026-12-13 08:34)

- Dashboard (user paste, 2026-12-13 08:32): Web Analytics sites relativityplayground.com (Automatic setup, 42 page views / 29 visits, created 2 days ago) and relativityplayground.online (Automatic setup, 0 / 0).
- `curl` with a browser User-Agent and `Accept: text/html` on https://relativityplayground.com/en/ → HTML contains the injected `static.cloudflareinsights.com/beacon.min.js` script with `data-cf-beacon` (token redacted). Plain `curl` does not get it (injection is for browsers).
- Headless Chromium over /en/ and /en/space-trip/ (script: tmp/analytics.mjs): `beacon.min.js` 200 and `/cdn-cgi/rum` 204 per page; `context.cookies()` = 0; `document.cookie` = "".
- Response headers: no `set-cookie` on /en/ or /en/space-trip/.
