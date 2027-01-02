/**
 * Kinematics for the Didactic Lab — mirror of `relativity_playground.kinematics` (python/), same
 * operations in the same order so results match the shared test vectors.
 *
 * In `addVelocities` both speeds are SIGNED fractions of c (negative = toward −x). Elsewhere the
 * frame's speed is a `Speed` (`{ beta }` or `{ gap }`), as in `special`. Metres and seconds; a
 * frame moving at beta moves toward +x.
 */
import { SPEED_OF_LIGHT } from "./constants";
import {
  dopplerFactor,
  PhysicsInputError,
  type Speed,
  speedGap,
} from "./special";

/** Validated [beta, gap], keeping the caller's own value exact (as `special`'s private helper). */
function betaAndGap(speed: Speed): [number, number] {
  const g = speedGap(speed);
  const { beta } = speed as { beta?: number };
  return [beta ?? 1 - g, g];
}

const gammaOfGap = (gap: number): number => 1 / Math.sqrt(gap * (2 - gap));

function checkAddends(u: number, v: number): void {
  if (!(Number.isFinite(u) && u >= -1 && u <= 1)) {
    throw new PhysicsInputError(`u must satisfy -1 <= u <= 1, got ${u}`);
  }
  if (!(Number.isFinite(v) && v > -1 && v < 1)) {
    throw new PhysicsInputError(`v must satisfy -1 < v < 1, got ${v}`);
  }
}

/** Speed (fraction of c) of something moving at `u` inside a frame moving at `v`: (u+v)/(1+uv). Light (u = ±1) stays exactly ±1. */
export function addVelocities(u: number, v: number): number {
  checkAddends(u, v);
  return (u + v) / (1 + u * v);
}

/** How far the relativistic sum falls below Newton's, fraction of c: (u+v)·uv/(1+uv), no cancellation. */
export function newtonShortfall(u: number, v: number): number {
  checkAddends(u, v);
  const uv = u * v;
  return ((u + v) * uv) / (1 + uv);
}

export interface LightClock {
  /** Tick seen on the train, 2L/c, s. */
  properTick: number;
  /** Tick of the train clock seen from the platform, gamma·properTick, s. */
  observedTick: number;
  gamma: number;
  /** c·t0 for half a tick: the mirror distance, m. */
  restLeg: number;
  /** v·t for half a tick: how far the train moves during one mirror crossing, m. */
  travelLeg: number;
  /** c·t for half a tick: the photon's diagonal seen from the platform, m. */
  path: number;
}

/** A light clock with mirrors `mirrorDistance` apart on a train at `speed`, and its Pythagoras triangle. */
export function lightClock(mirrorDistance: number, speed: Speed): LightClock {
  if (!(Number.isFinite(mirrorDistance) && mirrorDistance > 0)) {
    throw new PhysicsInputError(
      `mirrorDistance must be finite and > 0, got ${mirrorDistance}`,
    );
  }
  const [b, g] = betaAndGap(speed);
  const gamma = gammaOfGap(g);
  const halfProper = mirrorDistance / SPEED_OF_LIGHT;
  const halfObserved = gamma * halfProper;
  return {
    properTick: 2 * halfProper,
    observedTick: 2 * halfObserved,
    gamma,
    restLeg: mirrorDistance,
    travelLeg: b * SPEED_OF_LIGHT * halfObserved,
    path: SPEED_OF_LIGHT * halfObserved,
  };
}

/** Coordinates [x', t'] of the event (x, t) in a frame moving at `speed` toward +x. */
export function lorentzEvent(
  x: number,
  t: number,
  speed: Speed,
): [number, number] {
  if (!(Number.isFinite(x) && Number.isFinite(t))) {
    throw new PhysicsInputError(`x and t must be finite, got ${x}, ${t}`);
  }
  const [b, g] = betaAndGap(speed);
  const gamma = gammaOfGap(g);
  return [
    gamma * (x - b * SPEED_OF_LIGHT * t),
    gamma * (t - (b * x) / SPEED_OF_LIGHT),
  ];
}

/**
 * Strikes at both ends of a train of rest length `properLength`, simultaneous on the platform:
 * how much earlier the front one happens in the train's frame, s (vL/c²; 400 m at 0.5c ≈ 0.67 µs).
 */
export function simultaneityOffset(properLength: number, speed: Speed): number {
  if (!(Number.isFinite(properLength) && properLength >= 0)) {
    throw new PhysicsInputError(
      `properLength must be finite and >= 0, got ${properLength}`,
    );
  }
  const [b] = betaAndGap(speed);
  return (b * properLength) / SPEED_OF_LIGHT;
}

/** Invariant interval (c dt)² − dx², m², as (c|dt| − |dx|)(c|dt| + |dx|). */
export function spacetimeInterval(dx: number, dt: number): number {
  if (!(Number.isFinite(dx) && Number.isFinite(dt))) {
    throw new PhysicsInputError(`dx and dt must be finite, got ${dx}, ${dt}`);
  }
  const ct = SPEED_OF_LIGHT * Math.abs(dt);
  const d = Math.abs(dx);
  return (ct - d) * (ct + d);
}

export type IntervalClass = "timelike" | "lightlike" | "spacelike";

/** Where the second event lies relative to the first one's light cone. */
export function intervalClass(dx: number, dt: number): IntervalClass {
  const s2 = spacetimeInterval(dx, dt);
  if (s2 > 0) return "timelike";
  if (s2 < 0) return "spacelike";
  return "lightlike";
}

/** Whether some observer slower than light sees the two events in the opposite order (spacelike only). */
export function orderCanFlip(dx: number, dt: number): boolean {
  return intervalClass(dx, dt) === "spacelike";
}

/** Brightness boost of a star seen at `theta` by an observer moving at `speed`: D⁴ (bolometric beaming). */
export function beaming(theta: number, speed: Speed): number {
  return dopplerFactor(theta, speed) ** 4;
}

/**
 * Einstein's elevator: how far a level light beam drops, m, crossing a cabin `width` m wide with a
 * constant `acceleration` (m/s²). Exact (constant proper acceleration), without cancellation;
 * ½at² in everyday cases. The same holds at rest where gravity is `acceleration`.
 */
export function elevatorLightDrop(width: number, acceleration: number): number {
  for (const [name, value] of [
    ["width", width],
    ["acceleration", acceleration],
  ] as const) {
    if (!(Number.isFinite(value) && value >= 0)) {
      throw new PhysicsInputError(
        `${name} must be finite and >= 0, got ${value}`,
      );
    }
  }
  // x = at/c, and at² = x · width: no square to overflow (see the Python reference).
  const x = (acceleration / SPEED_OF_LIGHT) * (width / SPEED_OF_LIGHT);
  return x === Infinity ? width : width * (x / (1 + Math.hypot(1, x)));
}
