/** Intl formatting for Spacetime Fabric readouts (P-3: units and digits via Intl, not code). */
import { formatNumber, formatPercent } from "../../lib/format";
import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";
import { EARTH_MASS, SPEED_OF_LIGHT, SUN_MASS } from "../../physics";
import type { PresetId } from "./presets";
import type { FabricObject } from "./state";

const unit = (value: number, u: string, locale: Locale, digits = 3): string =>
  formatNumber(value, locale, { style: "unit", unit: u, unitDisplay: "long", maximumSignificantDigits: digits });

/** Distances: millimetres below 1 m, metres below 1 km, kilometres up to a million, then compact ("1.2 million kilometers"). */
export function formatDistance(meters: number, locale: Locale): string {
  if (meters > 0 && meters < 1) return unit(meters * 1000, "millimeter", locale);
  if (meters < 1000) return unit(meters, "meter", locale);
  const km = meters / 1000;
  if (km < 1e6) return unit(km, "kilometer", locale, 4);
  return formatNumber(km, locale, {
    style: "unit",
    unit: "kilometer",
    unitDisplay: "long",
    notation: "compact",
    compactDisplay: "long",
    maximumSignificantDigits: 3,
  });
}

/**
 * Clock rate with enough digits to show the slowdown: Earth's 0.9999999993 keeps its nines.
 * `deficit` is 1 − rate computed without cancellation.
 */
export function formatRate(rate: number, deficit: number, locale: Locale): string {
  const digits = deficit > 0 ? Math.min(15, Math.max(3, Math.ceil(-Math.log10(deficit)) + 3)) : 3;
  return formatNumber(rate, locale, { maximumSignificantDigits: digits });
}

/** Escape speed: km/s below 1% of c, a percentage of light speed above. */
export function formatSpeed(metersPerSecond: number, locale: Locale): { kind: "kms" | "c"; value: string } {
  const beta = metersPerSecond / SPEED_OF_LIGHT;
  if (beta < 0.01) return { kind: "kms", value: unit(metersPerSecond / 1000, "kilometer-per-second", locale) };
  return { kind: "c", value: formatPercent(beta, locale, 1) };
}

/** 10^k as words ("10,000", "10 billion"). */
export function formatFactor(exponent: number, locale: Locale): string {
  const value = 10 ** exponent;
  return exponent >= 6
    ? formatNumber(value, locale, { notation: "compact", compactDisplay: "long" })
    : formatNumber(value, locale);
}

/** A mass in Earth or Sun masses, 4 significant digits. */
export const formatMass = (value: number, locale: Locale): string =>
  formatNumber(value, locale, { maximumSignificantDigits: 4 });

export function objectName(id: PresetId, locale: Locale): string {
  const o = { locale };
  switch (id) {
    case "earth":
      return m.fabric_obj_earth({}, o);
    case "sun":
      return m.fabric_obj_sun({}, o);
    case "white-dwarf":
      return m.fabric_obj_white_dwarf({}, o);
    case "neutron-star":
      return m.fabric_obj_neutron_star({}, o);
    case "black-hole":
      return m.fabric_obj_black_hole({}, o);
  }
}

/** Name for sentences ("the Earth", "a custom object" reads as the generic name). */
export const objectLabel = (obj: FabricObject, locale: Locale): string =>
  obj.kind === "preset" ? objectName(obj.id, locale) : m.fabric_obj_custom({}, { locale });

/** A mass as "1 Earth mass" / "1.4 Sun masses": Earth units below 1% of the Sun. */
export function massText(kg: number, locale: Locale): string {
  const o = { locale };
  const sun = kg >= 0.01 * SUN_MASS;
  const n = kg / (sun ? SUN_MASS : EARTH_MASS);
  const value = formatMass(n, locale);
  const one = new Intl.PluralRules(locale).select(Number(n.toPrecision(4))) === "one";
  if (sun) return one ? m.fabric_mass_sun_one({ value }, o) : m.fabric_mass_sun({ value }, o);
  return one ? m.fabric_mass_earth_one({ value }, o) : m.fabric_mass_earth({ value }, o);
}

/** Masses in validation messages ("1E20"). */
export const formatScientific = (value: number, locale: Locale): string =>
  formatNumber(value, locale, { notation: "scientific" });

/** A share of the sheet (0 … 1) as a whole percentage, e.g. "63%". */
export const formatPercentAcross = (share: number, locale: Locale): string =>
  new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }).format(share);

/**
 * A bending angle (rad) in the unit that reads best: arcseconds, arcminutes or degrees, 3 significant
 * digits. Intl has no arc-second / arc-minute unit, so those two come from messages.
 */
export function formatAngle(rad: number, locale: Locale): string {
  const deg = (rad * 180) / Math.PI;
  const digits = (v: number) => new Intl.NumberFormat(locale, { maximumSignificantDigits: 3 }).format(v);
  if (deg < 1 / 60) return m.fabric_angle_arcsec({ value: digits(deg * 3600) }, { locale });
  if (deg < 1) return m.fabric_angle_arcmin({ value: digits(deg * 60) }, { locale });
  return new Intl.NumberFormat(locale, {
    style: "unit",
    unit: "degree",
    unitDisplay: "long",
    maximumSignificantDigits: 3,
  }).format(deg);
}

/** A speed as a multiple of the circular speed, e.g. "1.25". */
export const formatMultiple = (value: number, locale: Locale): string =>
  new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(value);
