/**
 * Length contraction view model (SPEC effects-contraction). Pure: pixel lengths for the two rows
 * of the "Shorter trip" visual and the ruler label numbers. Every number comes from src/physics.
 *
 * Row "measured from Earth": the trip has its rest length, the ship is contracted.
 * Row "measured by you": the ship has its rest length, the trip is contracted.
 */
import { formatNumber } from "../../lib/format";
import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";
import { contractedLength, LIGHT_YEAR, tripTimes } from "../../physics";
import { formatBeta, texText } from "../space-trip/explain";
import { formatDuration } from "../space-trip/duration";

/** SVG units (viewBox width 320): the track spans TRACK_FROM…TRACK_FROM + TRACK_PX. */
export const TRACK_FROM = 24;
export const TRACK_PX = 272;
export const SHIP_PX = 48;
/** Below this the shape would vanish; the numeric label carries the real value. */
export const MIN_PX = 3;

export interface ContractionView {
  /** L / L0 = 1/γ, in (0, 1]. */
  factor: number;
  /** Rest and contracted distance to the destination, metres. */
  restM: number;
  contractedM: number;
  /** One-way trip time on board = contracted distance / speed, s (equals the card's one-way traveler time). */
  oneWayS: number;
  /** Drawn length of the trip in the "measured by you" row. */
  tripPx: number;
  /** Drawn length of the ship in the "measured from Earth" row. */
  shipPx: number;
}

export function contractionView(
  gap: number,
  distanceM: number,
): ContractionView {
  const factor = contractedLength(1, { gap });
  return {
    factor,
    restM: distanceM,
    contractedM: contractedLength(distanceM, { gap }),
    oneWayS: tripTimes(distanceM, { gap }).traveler,
    ...drawnAt(factor),
  };
}

/** Pixel lengths for a (possibly animating) factor; never below MIN_PX. */
export function drawnAt(factor: number): { tripPx: number; shipPx: number } {
  return {
    tripPx: Math.max(MIN_PX, TRACK_PX * factor),
    shipPx: Math.max(MIN_PX, SHIP_PX * factor),
  };
}

/**
 * A distance for the ruler label: light-years from 0.01 ly up, kilometres below (as the Why?
 * drawer does). Below 1 two significant digits are kept even when the last is 0 ("0.60"), so the
 * value never reads as more exact than it is; large values use the long compact form
 * ("2.54 million").
 */
export function rulerDistance(
  meters: number,
  locale: Locale,
): { value: string; unit: "ly" | "km" } {
  const ly = meters >= 0.01 * LIGHT_YEAR;
  const x = ly ? meters / LIGHT_YEAR : meters / 1000;
  return { value: rulerNumber(x, locale), unit: ly ? "ly" : "km" };
}

export function rulerNumber(x: number, locale: Locale): string {
  if (x < 1) {
    return formatNumber(x, locale, {
      minimumSignificantDigits: 2,
      maximumSignificantDigits: 2,
    });
  }
  if (x >= 1e6) {
    return formatNumber(x, locale, {
      notation: "compact",
      compactDisplay: "long",
      maximumSignificantDigits: 3,
    });
  }
  return formatNumber(x, locale, { maximumSignificantDigits: 3 });
}

/** "4.24 light-years" / "384,000 km" with the ruler's number format. */
export function rulerText(meters: number, locale: Locale): string {
  const d = rulerDistance(meters, locale);
  const o = { locale };
  return d.unit === "ly"
    ? m.distance_ly({ value: d.value }, o)
    : m.distance_km({ value: d.value }, o);
}

const tt = (s: string) => `\\text{${texText(s)}}`;

/** Why? Math rows: L = L0·√(1 − β²) and t = L / v, substituted with the ruler's own numbers. */
export function contractionMath(
  v: ContractionView,
  gap: number,
  locale: Locale,
): { length: string; time: string } {
  const rest = tt(rulerText(v.restM, locale));
  const short = tt(rulerText(v.contractedM, locale));
  const beta = tt(formatBeta(gap, locale));
  return {
    length: `\\begin{aligned} L &= L_0\\sqrt{1-\\beta^2} \\\\ &= ${rest} \\times \\sqrt{1-${beta}^2} \\\\ &= ${short} \\end{aligned}`,
    time: `t = \\frac{L}{v} = \\frac{${short}}{${beta}\\,c} = ${tt(formatDuration(v.oneWayS, locale))}`,
  };
}
