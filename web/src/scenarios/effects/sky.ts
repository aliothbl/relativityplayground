/**
 * Starfield aberration model (SPEC effects-aberration). Pure and deterministic.
 *
 * Stars are spread uniformly over the whole sky in the rest frame (cos θ uniform in [−1, 1], φ
 * uniform), from a seeded PRNG. For a speed, each star's apparent angle from straight ahead comes
 * from `aberrationAngle` and its tint from the Doppler shift of a Sun-like 500 nm peak seen at that
 * angle. The forward hemisphere is drawn as an equidistant fisheye: radius ∝ apparent angle.
 * The readout counts stars within CONE_DEG of straight ahead from the same arrays as the picture.
 */
import { aberrationAngle, observedWavelength } from "../../physics";
import { SUN_PEAK_NM } from "./doppler";
import { mulberry32 } from "./random";
import { rgbCss, wavelengthToRgb } from "./spectrum";

export const SKY_STARS = 1500;
export const SKY_SEED = 11;
export const CONE_DEG = 30;
const CONE_RAD = (CONE_DEG * Math.PI) / 180;

export interface SkyStar {
  /** Rest-frame angle from straight ahead, radians in [0, π]. */
  theta: number;
  /** Angle around the direction of travel, radians in [0, 2π). */
  phi: number;
  /** Drawn size in CSS px. */
  size: number;
}

export function sky(n = SKY_STARS, seed = SKY_SEED): SkyStar[] {
  const rand = mulberry32(seed);
  return Array.from({ length: n }, () => {
    const cos = 1 - 2 * rand();
    return {
      theta: Math.acos(cos),
      phi: 2 * Math.PI * rand(),
      size: 1 + 1.5 * rand() ** 3,
    };
  });
}

/** Share of a uniform sky within `deg` of a direction: (1 − cos)/2. */
export const coneShare = (deg: number): number =>
  (1 - Math.cos((deg * Math.PI) / 180)) / 2;

export interface SkyView {
  /** Apparent angles from straight ahead, same order as the stars. */
  seen: Float64Array;
  /** CSS color per star, or null when its brightest light is invisible (outside 380–750 nm). */
  color: (string | null)[];
  /** Stars within CONE_DEG of straight ahead, of `total`. */
  inCone: number;
  total: number;
}

export function skyView(stars: readonly SkyStar[], gap: number): SkyView {
  const seen = new Float64Array(stars.length);
  const color: (string | null)[] = [];
  let inCone = 0;
  stars.forEach((s, i) => {
    const a = aberrationAngle(s.theta, { gap });
    seen[i] = a;
    if (a <= CONE_RAD) inCone += 1;
    const rgb = wavelengthToRgb(observedWavelength(SUN_PEAK_NM, a, { gap }));
    color.push(rgb ? rgbCss(rgb) : null);
  });
  return { seen, color, inCone, total: stars.length };
}

/** Fisheye radius for an apparent angle: 0 ahead, `radius` at 90°; null behind (not drawn). */
export function fisheye(angle: number, radius: number): number | null {
  return angle <= Math.PI / 2 ? (angle / (Math.PI / 2)) * radius : null;
}
