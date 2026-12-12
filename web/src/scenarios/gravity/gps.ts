/**
 * GPS story (SPEC gravity-gps-story): the satellite clock drift split into gravity and speed, and
 * what an uncorrected clock would do to your position. Every number comes from gpsDrift().
 */
import { formatNumber } from "../../lib/format";
import type { Locale } from "../../lib/locales";
import { gpsDrift } from "../../physics";

export const GPS_MAX_DAYS = 7;
export const GPS_DAY_STEP = 0.5;
/** Width of the drawn map, m: 7 uncorrected days (about 81 km) stay inside it. */
export const MAP_WIDTH_M = 200e3;
/** Length of the map's scale bar, m. */
export const SCALE_BAR_M = 20e3;

export interface GpsBar {
  id: "gravity" | "speed" | "net";
  /** µs/day as gpsDrift() gives it. */
  value: number;
  /** The value rounded to 2 decimals for display; gravity + speed = net exactly at this precision. */
  shown: number;
  /** Bar length as a fraction of the longest bar (0–1). */
  fraction: number;
}

const round2 = (x: number): number => Math.round(x * 100) / 100;

export function gpsBars(): GpsBar[] {
  const d = gpsDrift();
  const max = Math.max(Math.abs(d.gravity), Math.abs(d.speed), Math.abs(d.net));
  return (
    [
      ["gravity", d.gravity],
      ["speed", d.speed],
      ["net", d.net],
    ] as const
  ).map(([id, value]) => ({ id, value, shown: round2(value), fraction: Math.abs(value) / max }));
}

/** Position error after `days` without the relativity correction, m (0 with it). */
export function positionErrorAfter(days: number, correctionOff: boolean): number {
  if (!correctionOff) return 0;
  return gpsDrift().positionError * days;
}

/** "+45.65" / "−7.21": a signed number with 2 decimals (U+2212 minus). */
export function signedMicro(value: number, locale: Locale): string {
  return formatNumber(value, locale, { minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: "always" });
}

/** A distance on the map: metres under 1 km, else km with 3 significant digits. */
export function formatDistance(meters: number, locale: Locale): string {
  if (meters < 1000) {
    return formatNumber(Math.round(meters), locale, { style: "unit", unit: "meter", unitDisplay: "long" });
  }
  return formatNumber(meters / 1000, locale, {
    style: "unit",
    unit: "kilometer",
    unitDisplay: "long",
    maximumSignificantDigits: 3,
  });
}

export const isValidDays = (d: number): boolean =>
  Number.isFinite(d) && d >= 0 && d <= GPS_MAX_DAYS && Number.isInteger(d / GPS_DAY_STEP);
