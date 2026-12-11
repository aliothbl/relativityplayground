import type { Locale } from "./locales";

/** Format a number for display; every user-facing number goes through Intl (P-3). */
export function formatNumber(
  value: number,
  locale: Locale,
  options: Intl.NumberFormatOptions = {},
): string {
  return new Intl.NumberFormat(locale, options).format(value);
}

/** Format a fraction of light speed as a percentage, e.g. 0.999999 → "99.9999%". */
export function formatPercent(fraction: number, locale: Locale, maxDigits = 4): string {
  return formatNumber(fraction, locale, { style: "percent", maximumFractionDigits: maxDigits });
}
