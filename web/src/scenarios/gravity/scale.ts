/**
 * Log sliders for Gravity Clocks: positions 0–1000 map to a log range.
 * - Black-hole distance in multiples of r_s, 1.01× to 100× (never at or inside the horizon).
 * - Stay duration, 1 hour to 10 years.
 */
import { JULIAN_YEAR, SECONDS_PER_DAY } from "../../physics";

export const POSITION_MAX = 1000;

export interface LogRange {
  min: number;
  max: number;
}

export const BH_DISTANCE: LogRange = { min: 1.01, max: 100 };
export const DURATION: LogRange = { min: 3600, max: 10 * JULIAN_YEAR };

export const BH_STOPS: readonly number[] = [1.01, 1.5, 3, 10, 100];
export const DURATION_STOPS: ReadonlyArray<{ id: "hour" | "day" | "year" | "decade"; seconds: number }> = [
  { id: "hour", seconds: 3600 },
  { id: "day", seconds: SECONDS_PER_DAY },
  { id: "year", seconds: JULIAN_YEAR },
  { id: "decade", seconds: 10 * JULIAN_YEAR },
];

/** Slider position → value; both ends are exact. */
export function positionToValue(position: number, { min, max }: LogRange): number {
  const p = Math.min(Math.max(position, 0), POSITION_MAX);
  if (p <= 0) return min;
  if (p >= POSITION_MAX) return max;
  return 10 ** (Math.log10(min) + (p / POSITION_MAX) * (Math.log10(max) - Math.log10(min)));
}

export function valueToPosition(value: number, { min, max }: LogRange): number {
  const p = ((Math.log10(value) - Math.log10(min)) / (Math.log10(max) - Math.log10(min))) * POSITION_MAX;
  return Math.min(Math.max(p, 0), POSITION_MAX);
}

/** Round a slider value to 3 significant digits so URLs stay short; clamped into the range. */
export function tidy(value: number, { min, max }: LogRange): number {
  const v = Number(value.toPrecision(3));
  return Math.min(Math.max(v, min), max);
}

export const inRange = (v: number, { min, max }: LogRange): boolean => Number.isFinite(v) && v >= min && v <= max;
