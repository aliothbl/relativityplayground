import type { Locale } from "./locales";

/** Format a number for display; every user-facing number goes through Intl (P-3). */
export function formatNumber(
  value: number,
  locale: Locale,
  options: Intl.NumberFormatOptions = {},
): string {
  return new Intl.NumberFormat(locale, options).format(value);
}

/**
 * Format a fraction of light speed as a percentage, e.g. 0.999999 → "99.9999%".
 * Below 1% fixed decimals would round everyday speeds to "0%", so small values keep
 * 3 significant digits instead (car 4.54e-7 → "0.0000454%").
 */
export function formatPercent(fraction: number, locale: Locale, maxDigits = 4): string {
  if (fraction > 0 && fraction < 0.01) {
    return formatNumber(fraction, locale, { style: "percent", maximumSignificantDigits: 3 });
  }
  return formatNumber(fraction, locale, { style: "percent", maximumFractionDigits: maxDigits });
}
