/**
 * Gravity Clocks results. Every number comes from src/physics (P-1/P-2); this module only
 * combines them. "You stay" is measured by your own clock; the far-away clock runs 1/rate as long.
 */
import {
  circularOrbitSpeed,
  clockRate,
  EARTH_MASS,
  EARTH_RADIUS,
  JULIAN_YEAR,
  orbitClockRate,
  schwarzschildRadius,
  secondsLostPerYear,
  weakFieldTerms,
} from "../../physics";
import { ORBIT_IDS, PLACES, type PlaceId } from "./presets";
import type { GravityState } from "./state";

export interface Combined {
  /** Seconds your clock gains on a sea-level clock over the stay because gravity is weaker (≥ 0). */
  gravityS: number;
  /** Seconds it loses because it moves (≤ 0). */
  speedS: number;
  /** gravityS + speedS: positive means the orbit clock ends up ahead. */
  netS: number;
}

export interface GravityResult {
  place: PlaceId;
  /** dτ/dt of your clock relative to a clock far away, 0 < rate ≤ 1. */
  rate: number;
  /** 1 − rate, computed without cancellation where the physics module allows. */
  deficit: number;
  /** Your time (the stay) and the far-away time, s. */
  youS: number;
  farS: number;
  /** farS − youS, s. */
  differenceS: number;
  /** How many times slower your clock ticks: 1 / rate. */
  slowdown: number;
  /** Present for orbits around the Earth (ISS, GPS). */
  combined?: Combined;
}

/** Rate and deficit of a clock at this place. */
export function clockAt(place: PlaceId, bhDistance: number): { rate: number; deficit: number } {
  const p = PLACES[place];
  if (p.kind === "surface") {
    const body = { mass: p.mass, radius: p.radius };
    // secondsLostPerYear keeps the deficit exact even at 1e-10 (sea level).
    return { rate: clockRate(p.r, body), deficit: secondsLostPerYear(p.r, body) / JULIAN_YEAR };
  }
  if (p.kind === "orbit") {
    const rate = orbitClockRate(p.r, { mass: p.mass });
    return { rate, deficit: 1 - rate };
  }
  const r = bhDistance * schwarzschildRadius(p.mass);
  const body = { mass: p.mass, radius: null };
  return { rate: clockRate(r, body), deficit: secondsLostPerYear(r, body) / JULIAN_YEAR };
}

/** Orbit vs sea level over `seconds`, split into the gravity and speed effects (weak field). */
export function combinedAt(place: PlaceId, seconds: number): Combined | undefined {
  const p = PLACES[place];
  if (p.kind !== "orbit") return undefined;
  const earth = { mass: EARTH_MASS };
  const ground = weakFieldTerms(EARTH_RADIUS, 0, earth);
  const orbit = weakFieldTerms(p.r, circularOrbitSpeed(p.r, earth), earth);
  const gravityS = (orbit.gravity - ground.gravity) * seconds;
  const speedS = orbit.speed * seconds;
  return { gravityS, speedS, netS: gravityS + speedS };
}

export function computeGravity(s: GravityState): GravityResult {
  const { rate, deficit } = clockAt(s.place, s.bhDistance);
  const youS = s.duration;
  const differenceS = (youS * deficit) / rate;
  const result: GravityResult = {
    place: s.place,
    rate,
    deficit,
    youS,
    farS: youS + differenceS,
    differenceS,
    slowdown: 1 / rate,
  };
  if (s.combined && ORBIT_IDS.includes(s.place)) {
    const c = combinedAt(s.place, s.duration);
    if (c) result.combined = c;
  }
  return result;
}
