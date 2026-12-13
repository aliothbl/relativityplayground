/**
 * Donation links (SPEC site-donate). Plain links that open in a new tab: never a popup, an
 * interstitial, an embedded widget or a cookie (P-5). Ko-fi only, confirmed by the owner 2026-12-13.
 */
export const DONATE_URL = "https://ko-fi.com/relativityplayground";

/** Attributes for every donate link: new tab, no opener, no referrer leak beyond the origin. */
export const DONATE_LINK = {
  href: DONATE_URL,
  target: "_blank",
  rel: "noopener noreferrer",
} as const;
