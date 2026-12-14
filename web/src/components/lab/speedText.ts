import { betaToKilometersPerHour } from "../../lab/train-light/scene";
import { formatNumber } from "../../lib/format";
import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";

/** A speed as people read it: km/h below 0.01% of c, otherwise a percentage of c. */
export function speedText(beta: number, locale: Locale): string {
  const o = { locale };
  if (beta > 0 && beta < 1e-4) {
    return m.lab_kmh(
      {
        value: formatNumber(Math.round(betaToKilometersPerHour(beta)), locale),
      },
      o,
    );
  }
  const pct = formatNumber(beta, locale, {
    style: "percent",
    maximumFractionDigits: 1,
  });
  return m.lab_percent_c({ value: pct }, o);
}

/** A number for KaTeX, in the page's number format ({,} keeps a decimal comma tight). */
export function tex(x: number, locale: Locale, digits = 4): string {
  const s = formatNumber(x, locale, { maximumSignificantDigits: digits });
  return s.replace(",", "{,}");
}
