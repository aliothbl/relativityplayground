/**
 * Special relativity — mirror of `relativity_playground.special` (python/), same operations in the
 * same order so results match the shared test vectors.
 *
 * A speed is `{ beta }` (v / c) or `{ gap }` (1 − beta), exactly one. Near light speed use `gap`.
 * 1 − beta² is always gap·(2 − gap) (P-7). Model: constant speed, instant acceleration.
 */
import { JULIAN_YEAR, SPEED_OF_LIGHT } from "./constants";

export type Speed = { beta: number; gap?: never } | { gap: number; beta?: never };

export class PhysicsInputError extends RangeError {
  override name = "PhysicsInputError";
}

/** Gap to light speed, 1 − beta. Throws unless 0 ≤ beta < 1 (0 < gap ≤ 1). */
export function speedGap(speed: Speed): number {
  const { beta, gap } = speed as { beta?: number; gap?: number };
  if ((beta === undefined) === (gap === undefined)) {
    throw new PhysicsInputError("pass exactly one of beta or gap");
  }
  if (beta !== undefined) {
    if (!(Number.isFinite(beta) && beta >= 0 && beta < 1)) {
      throw new PhysicsInputError(`beta must satisfy 0 <= beta < 1, got ${beta}`);
    }
    return 1 - beta;
  }
  if (!(Number.isFinite(gap) && (gap as number) > 0 && (gap as number) <= 1)) {
    throw new PhysicsInputError(`gap must satisfy 0 < gap <= 1, got ${gap}`);
  }
  return gap as number;
}

function oneMinusBetaSquared(gap: number): number {
  return gap * (2 - gap);
}

/** Lorentz factor gamma = 1 / sqrt(1 − beta²). */
export function lorentzFactor(speed: Speed): number {
  return 1 / Math.sqrt(oneMinusBetaSquared(speedGap(speed)));
}

/** Rest-frame duration while a clock moving at `speed` ticks `properTime` (same unit in/out). */
export function dilatedTime(properTime: number, speed: Speed): number {
  if (!(Number.isFinite(properTime) && properTime >= 0)) {
    throw new PhysicsInputError(`properTime must be finite and >= 0, got ${properTime}`);
  }
  return properTime * lorentzFactor(speed);
}

export interface TripTimes {
  /** Time elapsed on Earth, s. */
  earth: number;
  /** Time elapsed on board, s. */
  traveler: number;
  /** earth − traveler, s. */
  difference: number;
  gamma: number;
}

/** Earth and traveler durations over `distance` metres at constant speed (above zero). */
export function tripTimes(
  distance: number,
  speed: Speed,
  { roundTrip = false }: { roundTrip?: boolean } = {},
): TripTimes {
  if (!(Number.isFinite(distance) && distance >= 0)) {
    throw new PhysicsInputError(`distance must be finite and >= 0, got ${distance}`);
  }
  const g = speedGap(speed);
  if (g >= 1) throw new PhysicsInputError("speed must be above zero for a trip");
  const oneMinusB2 = oneMinusBetaSquared(g);
  const path = roundTrip ? 2 * distance : distance;
  const earth = path / ((1 - g) * SPEED_OF_LIGHT);
  const traveler = earth * Math.sqrt(oneMinusB2);
  return { earth, traveler, difference: earth - traveler, gamma: 1 / Math.sqrt(oneMinusB2) };
}

export interface TwinAges {
  traveler: number;
  stayAtHome: number;
}

/** Ages (Julian years) after a round trip to a destination `distance` metres away. */
export function twinAges(
  distance: number,
  speed: Speed,
  { travelerAge = 20, stayAtHomeAge = 20 }: { travelerAge?: number; stayAtHomeAge?: number } = {},
): TwinAges {
  for (const [name, age] of [
    ["travelerAge", travelerAge],
    ["stayAtHomeAge", stayAtHomeAge],
  ] as const) {
    if (!(Number.isFinite(age) && age >= 0)) {
      throw new PhysicsInputError(`${name} must be finite and >= 0, got ${age}`);
    }
  }
  const t = tripTimes(distance, speed, { roundTrip: true });
  return {
    traveler: travelerAge + t.traveler / JULIAN_YEAR,
    stayAtHome: stayAtHomeAge + t.earth / JULIAN_YEAR,
  };
}
