/**
 * Human-readable durations via Intl unit formatting (P-3: unit names come from Intl, not from code).
 * Picks the largest sensible unit; years ≥ 10,000 use compact long notation ("2.54 million years").
 */
import { JULIAN_YEAR, SECONDS_PER_DAY } from "../../physics";
import type { Locale } from "../../lib/locales";

type Unit = "microsecond" | "millisecond" | "second" | "minute" | "hour" | "day" | "year";

export function pickUnit(seconds: number): { unit: Unit; value: number } {
  const s = Math.abs(seconds);
  if (s === 0) return { unit: "second", value: 0 }; // a clock at rest reads "0 seconds"
  if (s < 1e-3) return { unit: "microsecond", value: seconds * 1e6 };
  if (s < 1) return { unit: "millisecond", value: seconds * 1e3 };
  if (s < 60) return { unit: "second", value: seconds };
  if (s < 3600) return { unit: "minute", value: seconds / 60 };
  if (s < SECONDS_PER_DAY) return { unit: "hour", value: seconds / 3600 };
  if (s < JULIAN_YEAR) return { unit: "day", value: seconds / SECONDS_PER_DAY };
  return { unit: "year", value: seconds / JULIAN_YEAR };
}

const formatters = new Map<string, Intl.NumberFormat>();

/** Intl formatters are costly to build and the clocks format every animation frame: cache them. */
function formatterFor(locale: Locale, unit: Unit, compact: boolean): Intl.NumberFormat {
  const key = `${locale}|${unit}|${compact}`;
  let f = formatters.get(key);
  if (!f) {
    f = new Intl.NumberFormat(locale, {
      style: "unit",
      unit,
      unitDisplay: "long",
      maximumSignificantDigits: 3,
      ...(compact ? { notation: "compact", compactDisplay: "long" } : {}),
    });
    formatters.set(key, f);
  }
  return f;
}

export function formatDuration(seconds: number, locale: Locale): string {
  const { unit, value } = pickUnit(seconds);
  return formatterFor(locale, unit, unit === "year" && Math.abs(value) >= 10_000).format(value);
}
