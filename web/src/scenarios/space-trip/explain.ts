/**
 * Content builders for the Why? drawer (SPEC space-trip-explain-tour). The Math tab substitutes the
 * user's own numbers, formatted by the same helpers as the results card, so both always agree
 * (invariant: one source, the physics module via computeTrip).
 */
import { formatNumber } from "../../lib/format";
import type { Locale } from "../../lib/locales";
import { LIGHT_YEAR } from "../../physics";
import type { TripResult } from "./compute";
import { formatDuration } from "./duration";

/** γ as the results card shows it (7 significant digits). */
export const formatGamma = (gamma: number, locale: Locale): string =>
  formatNumber(gamma, locale, { maximumSignificantDigits: 7 });

/** β = 1 − gap as a decimal; 10 significant digits keep 0.999999999 from rounding to 1. */
export const formatBeta = (gap: number, locale: Locale): string =>
  formatNumber(1 - gap, locale, { maximumSignificantDigits: 10 });

/** Distances of 0.01 light-years and more read in light-years, shorter ones in kilometres. */
export function distanceParts(meters: number, locale: Locale): { value: string; unit: "ly" | "km" } {
  if (meters >= 0.01 * LIGHT_YEAR) {
    return { value: formatNumber(meters / LIGHT_YEAR, locale, { maximumSignificantDigits: 6 }), unit: "ly" };
  }
  return { value: formatNumber(meters / 1000, locale, { maximumSignificantDigits: 6 }), unit: "km" };
}

/** Escape text for KaTeX's \text{…} (Intl output may hold spaces, commas and, rarely, symbols). */
export function texText(s: string): string {
  return s.replace(/[\\{}$&#^_%~]/g, (c) => {
    if (c === "\\") return "\\textbackslash{}";
    if (c === "^") return "\\textasciicircum{}";
    if (c === "~") return "\\textasciitilde{}";
    return `\\${c}`;
  });
}

const t = (s: string) => `\\text{${texText(s)}}`;

export interface MathValues {
  beta: string;
  gamma: string;
  distance: string;
  earth: string;
  traveler: string;
}

/** The display values the Math tab substitutes (identical strings to the results card). */
export function mathValues(result: TripResult, gap: number, distanceText: string, locale: Locale): MathValues {
  return {
    beta: formatBeta(gap, locale),
    gamma: formatGamma(result.gamma, locale),
    distance: distanceText,
    earth: formatDuration(result.earthS, locale),
    traveler: formatDuration(result.travelerS, locale),
  };
}

/** Stack "lhs = a = b = c" one step per line so equations fit a 360 px phone. */
const aligned = (lhs: string, ...rhs: string[]): string =>
  `\\begin{aligned} ${lhs} ${rhs.map((r) => `&= ${r}`).join(" \\\\ ")} \\end{aligned}`;

/** The three equations, symbolic then substituted. `c` is the speed of light. */
export function mathSteps(v: MathValues, roundTrip: boolean): { gamma: string; earth: string; traveler: string } {
  const path = roundTrip ? `2 \\times ${t(v.distance)}` : t(v.distance);
  const pathSymbol = roundTrip ? "2d" : "d";
  return {
    gamma: aligned("\\gamma", "\\frac{1}{\\sqrt{1 - \\beta^2}}", `\\frac{1}{\\sqrt{1 - ${t(v.beta)}^2}}`, t(v.gamma)),
    earth: aligned("t_{\\text{Earth}}", `\\frac{${pathSymbol}}{\\beta c}`, `\\frac{${path}}{${t(v.beta)}\\, c}`, t(v.earth)),
    traveler: aligned(
      "t_{\\text{traveler}}",
      "\\frac{t_{\\text{Earth}}}{\\gamma}",
      `\\frac{${t(v.earth)}}{${t(v.gamma)}}`,
      t(v.traveler),
    ),
  };
}
