/**
 * Doppler color view model (SPEC effects-doppler). Pure: where a Sun-like star's brightest light
 * lands for the traveler, looking straight ahead (θ = 0) and straight behind (θ = π), and where
 * the markers sit on the 300–900 nm color bar. Every wavelength comes from src/physics.
 */
import { formatNumber } from "../../lib/format";
import type { Locale } from "../../lib/locales";
import { observedWavelength } from "../../physics";
import {
  type Band,
  type ColorName,
  type Rgb,
  band,
  colorName,
  wavelengthToRgb,
} from "./spectrum";

/** The Sun's light peaks near 500 nm (blue-green), though all its colors together look white. */
export const SUN_PEAK_NM = 500;

/** Color bar geometry in SVG units (viewBox width 320). */
export const BAR = { fromNm: 300, toNm: 900, x0: 10, width: 300 } as const;

export type Look = "fwd" | "back";

export interface Shift {
  nm: number;
  band: Band;
  color: ColorName | null;
  /** null when invisible (outside 380–750 nm): never a color for those (invariant). */
  rgb: Rgb | null;
  /** Marker x on the bar, clamped to its ends. */
  barX: number;
  /** -1 off the short end, 1 off the long end, 0 on the bar. */
  off: -1 | 0 | 1;
}

export function barX(nm: number): { x: number; off: -1 | 0 | 1 } {
  const { fromNm, toNm, x0, width } = BAR;
  if (nm < fromNm) return { x: x0, off: -1 };
  if (nm > toNm) return { x: x0 + width, off: 1 };
  return { x: x0 + ((nm - fromNm) / (toNm - fromNm)) * width, off: 0 };
}

export function shift(nm: number): Shift {
  const { x, off } = barX(nm);
  return {
    nm,
    band: band(nm),
    color: colorName(nm),
    rgb: wavelengthToRgb(nm),
    barX: x,
    off,
  };
}

export function dopplerView(gap: number): { ahead: Shift; behind: Shift } {
  return {
    ahead: shift(observedWavelength(SUN_PEAK_NM, 0, { gap })),
    behind: shift(observedWavelength(SUN_PEAK_NM, Math.PI, { gap })),
  };
}

/** Wavelength number: whole nanometres from 10 nm up, 2 significant digits below (X-rays). */
export function formatNm(nm: number, locale: Locale): string {
  return nm >= 10
    ? formatNumber(nm, locale, { maximumFractionDigits: 0 })
    : formatNumber(nm, locale, { maximumSignificantDigits: 2 });
}

export interface WindowStar {
  /** Position as a fraction of the window (0–1) and radius in CSS px. */
  x: number;
  y: number;
  r: number;
}

/** Deterministic star positions for the window (mulberry32), so a URL always draws the same sky. */
export function windowStars(count = 36, seed = 7): WindowStar[] {
  let a = seed >>> 0;
  const rand = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return Array.from({ length: count }, () => ({
    x: rand(),
    y: rand(),
    r: 0.8 + 1.8 * rand() ** 2,
  }));
}
