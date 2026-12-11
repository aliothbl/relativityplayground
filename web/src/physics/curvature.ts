/**
 * Curved spacetime around one non-rotating spherical body — mirror of
 * `relativity_playground.curvature` (python/), same operations in the same order so results match
 * the shared test vectors. SI units: kg, m (r from the centre), m/s, radians.
 *
 * A body is `{ mass, radius }`. `radius` null/undefined is a black hole (exterior only, r ≥ r_s);
 * a finite radius must exceed Buchdahl's limit 9/8 r_s, else PhysicsInputError.
 *
 * Shape: z = 2√(r_s(r − r_s)) for r ≥ R; inside, the spherical cap C − √(a² − r²), a = √(R³/r_s),
 * written as z(R) − (R² − r²)/(√(a² − R²) + √(a² − r²)) so nothing cancels.
 * Clock rate: √(1 − r_s/r) outside; 3/2·√(1 − r_s/R) − 1/2·√(1 − r_s r²/R³) inside.
 */
import { GRAVITATIONAL_CONSTANT, JULIAN_YEAR, SPEED_OF_LIGHT } from "./constants";
import { PhysicsInputError } from "./special";

export interface Body {
  /** Mass, kg. */
  mass: number;
  /** Radius, m; null or omitted for a black hole. */
  radius?: number | null;
}

function positive(name: string, value: number): number {
  if (!(Number.isFinite(value) && value > 0)) {
    throw new PhysicsInputError(`${name} must be finite and > 0, got ${value}`);
  }
  return value;
}

/** Schwarzschild radius r_s = 2GM / c², m (Earth: about 8.87 mm; Sun: about 2.95 km). */
export function schwarzschildRadius(mass: number): number {
  positive("mass", mass);
  return (2 * GRAVITATIONAL_CONSTANT * mass) / (SPEED_OF_LIGHT * SPEED_OF_LIGHT);
}

/** Smallest radius of any static body of this mass, 9/8 r_s (Buchdahl's limit), m. */
export function buchdahlRadius(mass: number): number {
  return 1.125 * schwarzschildRadius(mass);
}

/** Validate a body; return [r_s, radius or null]. */
function checkBody(body: Body): [number, number | null] {
  const rs = schwarzschildRadius(body.mass);
  const radius = body.radius ?? null;
  if (radius !== null) {
    positive("radius", radius);
    if (radius <= 1.125 * rs) {
      throw new PhysicsInputError(
        `radius ${radius} m is within Buchdahl's limit 9/8 r_s = ${1.125 * rs} m: ` +
          "no static body is that compact, it would be a black hole (pass radius null)",
      );
    }
  }
  return [rs, radius];
}

/** Validate r; return true when r is inside the body. */
function isInside(r: number, rs: number, radius: number | null): boolean {
  if (!(Number.isFinite(r) && r >= 0)) {
    throw new PhysicsInputError(`r must be finite and >= 0, got ${r}`);
  }
  const inside = radius !== null && r < radius;
  if (!inside && r < rs) {
    throw new PhysicsInputError(`r must be >= the Schwarzschild radius ${rs} m outside a body, got ${r}`);
  }
  return inside;
}

/** 1 − √(1 − x) without cancellation for small x. */
const deficit = (x: number): number => x / (1 + Math.sqrt(1 - x));

// Unchecked kernels shared by the scalar API and the grid helper.
function heightAt(r: number, rs: number, radius: number | null, inside: boolean): number {
  if (!inside) return 2 * Math.sqrt(rs * (r - rs));
  const R = radius as number;
  const a2 = R ** 3 / rs;
  const atSurface = Math.sqrt((R * R * (R - rs)) / rs);
  const here = Math.sqrt(a2 - r * r);
  return 2 * Math.sqrt(rs * (R - rs)) - ((R - r) * (R + r)) / (atSurface + here);
}

function rateAt(r: number, rs: number, radius: number | null, inside: boolean): number {
  if (!inside) return Math.sqrt((r - rs) / r);
  const R = radius as number;
  return 1.5 * Math.sqrt(1 - rs / R) - 0.5 * Math.sqrt(1 - (rs * r * r) / R ** 3);
}

/** Height z(r) of the equatorial slice of space (embedding diagram), m; grows outwards. */
export function flammHeight(r: number, body: Body): number {
  const [rs, radius] = checkBody(body);
  return heightAt(r, rs, radius, isInside(r, rs, radius));
}

/** Slope dz/dr of {@link flammHeight}; Infinity at r = r_s. */
export function flammSlope(r: number, body: Body): number {
  const [rs, radius] = checkBody(body);
  if (!isInside(r, rs, radius)) return r === rs ? Infinity : Math.sqrt(rs / (r - rs));
  const R = radius as number;
  return r / Math.sqrt(R ** 3 / rs - r * r);
}

/** Clock rate dτ/dt at r relative to a clock far away (0 < rate ≤ 1; 0 at a horizon). */
export function clockRate(r: number, body: Body): number {
  const [rs, radius] = checkBody(body);
  return rateAt(r, rs, radius, isInside(r, rs, radius));
}

/** Seconds a clock at r falls behind a far-away clock per Julian year. */
export function secondsLostPerYear(r: number, body: Body): number {
  const [rs, radius] = checkBody(body);
  if (!isInside(r, rs, radius)) return JULIAN_YEAR * deficit(rs / r);
  const R = radius as number;
  return JULIAN_YEAR * (1.5 * deficit(rs / R) - 0.5 * deficit((rs * r * r) / R ** 3));
}

/** Escape speed c·√(r_s / r) at r ≥ r_s, m/s. */
export function escapeSpeed(r: number, { mass }: { mass: number }): number {
  const rs = schwarzschildRadius(mass);
  isInside(r, rs, null);
  return SPEED_OF_LIGHT * Math.sqrt(rs / r);
}

/** Deflection 2 r_s / b of a light ray passing at distance b, radians (weak field, b ≫ r_s). */
export function lightBending(b: number, { mass }: { mass: number }): number {
  positive("b", b);
  return (2 * schwarzschildRadius(mass)) / b;
}

export interface CurvatureGrid {
  /** z(r) per point, m (float32 for rendering; NaN inside a black hole's horizon). */
  height: Float32Array;
  /** Clock rate per point (NaN inside a black hole's horizon). */
  rate: Float32Array;
}

/**
 * Heights and clock rates for many radii at once (e.g. a 128×128 mesh), computed in float64 and
 * written into preallocated float32 arrays so slider drags allocate nothing. Same kernels as the
 * scalar functions; points inside a black hole's horizon get NaN.
 */
export function curvatureGrid(radii: ArrayLike<number>, body: Body, out: CurvatureGrid): CurvatureGrid {
  const [rs, radius] = checkBody(body);
  const n = radii.length;
  if (out.height.length < n || out.rate.length < n) {
    throw new PhysicsInputError(`output arrays need ${n} elements`);
  }
  for (let i = 0; i < n; i++) {
    const r = radii[i] as number;
    if (!(Number.isFinite(r) && r >= 0)) throw new PhysicsInputError(`r must be finite and >= 0, got ${r}`);
    const inside = radius !== null && r < radius;
    if (!inside && r < rs) {
      out.height[i] = NaN;
      out.rate[i] = NaN;
      continue;
    }
    out.height[i] = heightAt(r, rs, radius, inside);
    out.rate[i] = rateAt(r, rs, radius, inside);
  }
  return out;
}
