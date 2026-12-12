# Digest — SPEC-20261211-0904-site-share-donate-pwa: site share donate pwa
<!-- ≤2000 bytes LF; the tool measures -->

**Summary:** Site shell features: About page, Share button with Open Graph preview images rendered at build time, and offline PWA install.
**Size:** M · **Features:** web/shell · **Created:** 2026-12-11 09:04 · **Completed:** 2026-12-12 15:18
**Criteria:** 4/4 closed · **Final commit:** `b220595`
**Delivered:** done. About page, header Share button, OG meta and per-page 1200×630 images (Satori + resvg), and an offline PWA (@vite-pwa/astro 2) are delivered. All 4 criteria are verified. Donations were split out to SPEC-20261212-1448-site-donate (user quote in the LOG).
**Decisions:**
- Donations moved out to SPEC-20261212-1448-site-donate
- Shell implementation choices: one OG image per page, header Share, manual SW registration

_Full context: journal.md + main.md in this folder._
