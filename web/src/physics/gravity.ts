/**
 * Clocks in gravity: at rest, on circular orbits, and the GPS satellite clock — mirror of
 * `relativity_playground.gravity` (python/), same operations in the same order so results match
 * the shared test vectors. SI units: kg, m, m/s, s.
 *
 * Exact rate on a circular Schwarzschild orbit: √(1 − 3r_s/(2r)), r > 3/2 r_s.
 * Weak field: dτ/dt ≈ 1 − GM/(rc²) (gravity) − v²/(2c²) (speed); the terms are returned apart.
 * Rates are close to 1, so the API works with shifts (rate − 1, negative = slower).
 */
import {
  EARTH_GM,
  EARTH_RADIUS,
  GRAVITATIONAL_CONSTANT,
  SECONDS_PER_DAY,
  SPEED_OF_LIGHT,
} from "./constants";
import { schwarzschildRadius } from "./curvature";
import { PhysicsInputError } from "./special";

/** Radius of a GPS satellite's orbit (semi-major axis, about 20,200 km altitude), m. */
export const GPS_ORBIT_RADIUS = 26_560e3;

const C2 = SPEED_OF_LIGHT * SPEED_OF_LIGHT;

function checkRadius(r: number, rs: number): number {
  if (!(Number.isFinite(r) && r > 0)) {
    throw new PhysicsInputError(`r must be finite and > 0, got ${r}`);
  }
  if (r < rs) {
    throw new PhysicsInputError(
      `r must be >= the Schwarzschild radius ${rs} m, got ${r}`,
    );
  }
  return r;
}

/**
 * Rate dτ/dt of a clock on a circular orbit of radius r, relative to a clock far away
 * (includes gravity and the orbital speed). No circular orbit at r ≤ 3/2 r_s: PhysicsInputError.
 */
export function orbitClockRate(r: number, { mass }: { mass: number }): number {
  const rs = schwarzschildRadius(mass);
  checkRadius(r, rs);
  if (r <= 1.5 * rs) {
    throw new PhysicsInputError(
      `no circular orbit at r = ${r} m: it must be beyond the photon sphere 3/2 r_s = ${1.5 * rs} m`,
    );
  }
  return Math.sqrt((r - 1.5 * rs) / r);
}

/** Newtonian circular orbit speed √(GM/r), m/s (ISS: about 7.66 km/s; GPS: about 3.87 km/s). */
export function circularOrbitSpeed(
  r: number,
  { mass }: { mass: number },
): number {
  checkRadius(r, schwarzschildRadius(mass));
  return Math.sqrt((GRAVITATIONAL_CONSTANT * mass) / r);
}

/** Fractional clock-rate shifts (rate − 1) relative to a clock at rest far away; total = sum. */
export interface WeakField {
  gravity: number;
  speed: number;
  total: number;
}

/** Weak-field split: gravity −GM/(rc²), speed −v²/(2c²), for a clock moving at v (0 ≤ v < c). */
export function weakFieldTerms(
  r: number,
  v: number,
  { mass }: { mass: number },
): WeakField {
  const rs = schwarzschildRadius(mass);
  checkRadius(r, rs);
  if (!(Number.isFinite(v) && v >= 0 && v < SPEED_OF_LIGHT)) {
    throw new PhysicsInputError(`v must be finite and in [0, c), got ${v}`);
  }
  const gravity = (-0.5 * rs) / r;
  const speed = (-0.5 * v * v) / C2;
  return { gravity, speed, total: gravity + speed };
}

/**
 * Seconds per day that clock a gains on clock b (negative: a falls behind): (a − b) × 86,400 s.
 * Exact subtraction (Sterbenz) when the rates are within a factor 2 of each other.
 */
export function driftPerDay(rateA: number, rateB: number): number {
  for (const [name, rate] of [
    ["rateA", rateA],
    ["rateB", rateB],
  ] as const) {
    if (!(Number.isFinite(rate) && rate > 0 && rate <= 1)) {
      throw new PhysicsInputError(`${name} must be in (0, 1], got ${rate}`);
    }
  }
  return (rateA - rateB) * SECONDS_PER_DAY;
}

/**
 * A GPS satellite clock against a clock at sea level, per day: gravity, speed and net in µs/day
 * (positive: the satellite clock runs fast); positionError = net × c, m per day if uncorrected.
 */
export interface GpsDrift {
  gravity: number;
  speed: number;
  net: number;
  positionError: number;
}

/**
 * The textbook GPS decomposition: about +45.7 (gravity), −7.2 (speed), +38.4 µs/day; weak field,
 * circular orbit, ground clock at EARTH_RADIUS, no Earth rotation (under 1 µs/day from published).
 */
export function gpsDrift(): GpsDrift {
  const gmC2 = EARTH_GM / C2;
  // GM/c² (1/R − 1/r) as a single product: no cancellation.
  const gravity =
    (gmC2 * (GPS_ORBIT_RADIUS - EARTH_RADIUS)) /
    (EARTH_RADIUS * GPS_ORBIT_RADIUS);
  const speed = (-0.5 * EARTH_GM) / GPS_ORBIT_RADIUS / C2;
  const net = gravity + speed;
  const dayUs = SECONDS_PER_DAY * 1e6;
  return {
    gravity: gravity * dayUs,
    speed: speed * dayUs,
    net: net * dayUs,
    positionError: net * SECONDS_PER_DAY * SPEED_OF_LIGHT,
  };
}
