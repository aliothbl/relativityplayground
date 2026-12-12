/** Wording and number formatting for Gravity Clocks (P-3: numbers through Intl, text from en.json). */
import { formatNumber } from "../../lib/format";
import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";
import { formatDuration } from "../space-trip/duration";
import type { PlaceId } from "./presets";

export function placeName(id: PlaceId, locale: Locale): string {
  const o = { locale };
  switch (id) {
    case "sea-level":
      return m.place_sea_level({}, o);
    case "everest":
      return m.place_everest({}, o);
    case "iss":
      return m.place_iss({}, o);
    case "gps":
      return m.place_gps({}, o);
    case "sun":
      return m.place_sun({}, o);
    case "white-dwarf":
      return m.place_white_dwarf({}, o);
    case "neutron-star":
      return m.place_neutron_star({}, o);
    case "black-hole":
      return m.place_black_hole({}, o);
  }
}

const nanoFormatters = new Map<Locale, Intl.NumberFormat>();

/** Like formatDuration, plus nanoseconds for effects under a microsecond (Everest vs sea level). */
export function formatSpan(seconds: number, locale: Locale): string {
  const s = Math.abs(seconds);
  if (s === 0 || s >= 1e-6) return formatDuration(seconds, locale);
  let f = nanoFormatters.get(locale);
  if (!f) {
    f = new Intl.NumberFormat(locale, {
      style: "unit",
      unit: "nanosecond",
      unitDisplay: "long",
      maximumSignificantDigits: 3,
    });
    nanoFormatters.set(locale, f);
  }
  return f.format(seconds * 1e9);
}

/**
 * Clock rate with enough digits to show the first 3 significant digits of how far it is from 1
 * (sea level: 0.999999999304; neutron star: 0.811).
 */
export function formatRate(rate: number, deficit: number, locale: Locale): string {
  const digits = deficit >= 0.01 ? 3 : Math.min(21, Math.floor(-Math.log10(deficit)) + 3);
  return formatNumber(rate, locale, { maximumSignificantDigits: digits });
}

/**
 * "Your clock ticks 10.1 times slower" when the effect is large; parts per million or per
 * billion when the rate is within 1% or 1e-6 of a far-away clock.
 */
export function slowdownText(slowdown: number, deficit: number, locale: Locale): string {
  const o = { locale };
  if (deficit >= 0.01) {
    return m.gravity_slowdown_times({ times: formatNumber(slowdown, locale, { maximumSignificantDigits: 3 }) }, o);
  }
  if (deficit >= 1e-6) {
    return m.gravity_slowdown_ppm({ n: formatNumber(deficit * 1e6, locale, { maximumSignificantDigits: 3 }) }, o);
  }
  return m.gravity_slowdown_ppb({ n: formatNumber(deficit * 1e9, locale, { maximumSignificantDigits: 3 }) }, o);
}

export function bhDistanceText(multiple: number, locale: Locale): string {
  return m.gravity_bh_distance_value({ times: formatNumber(multiple, locale, { maximumSignificantDigits: 3 }) }, { locale });
}
