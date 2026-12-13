# SPEC-20261212-1448: site donate

**Status:** done
**Size:** M
**Owner:** @aliothbl
**Created:** 2026-12-12 14:48
**Activated:** 2026-12-13 09:07
**Completed:** 2026-12-13 13:01
**Paused at:** —
**Final commit:** `fdb7f7e`
**Keywords:** donate, ko-fi, github-sponsors, footer, results-card
**Features:** web/shell
**Branch:** feat/site-donate
**Program:** relativity-playground
**Workspace:** —
**Origin:** split out of SPEC-20261211-0904-site-share-donate-pwa. The user, 2026-12-12 14:33: "pode fazer sem a doação"
**Summary:** Donate links (Ko-fi and/or GitHub Sponsors) in the footer and on the results card. They are plain links, never a popup.

## Goal

Let visitors support the site without a backend while it stays ad-free and tracker-free (P-5). This scope was moved out of site-share-donate-pwa because the user is not setting up donations yet.

## Scope

**IN:**
- Donate links in the footer and on the results card. They open in a new tab and are plain links, never a popup.
- Platform: Ko-fi only (confirmed by the user 2026-12-13 09:04: "Pronto, https://ko-fi.com/relativityplayground"). The link is a config value (`web/src/lib/donate.ts`).

**OUT:**
- Paid tier / checkout

## Invariants

- NEVER a popup, interstitial or cookie for donations (P-5)

## Implementation

The link URLs live in one config module, and the footer (Base layout) and the results card read them. The texts come from en.json.

### Data model

| Entity | Fields / change |
|---|---|
| — | no data change |

## Risks

- The donation accounts do not exist yet. Mitigation: activate only after the user has created them.

## Success signals

- The donation links are visible on every page and on the results card, and they lead to working donation pages.

## Acceptance criteria

- [x] Donate links appear in the footer and on the results card and open in a new tab, no dialog (2026-12-13 12:47, commit `c964095`, verify: exit 0) | verify: `cd web && npx playwright test shell --grep donate`
- [x] On the deployed site the footer and results-card links point to https://ko-fi.com/relativityplayground in a new tab (automated), and the owner confirms in a real browser that the Ko-fi page opens (Ko-fi blocks automated clients) (2026-12-13 13:00, commit `c191811`, verify: exit 0) | verify: `BASE_URL=https://feat-site-donate-relativityplayground.alioth-latour.workers.dev npx --prefix web playwright test -c web/playwright.config.ts shell --grep donate-live` (owner confirmed 2026-12-13 12:57: "abriu, doação funcionando."; Ko-fi 13:00: "You are now ready to accept payments with PayPal on Ko-fi.")
