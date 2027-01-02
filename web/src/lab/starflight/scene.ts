/**
 * Lab module 6, What the universe looks like near c (SPEC lab-starflight): pure scene logic. A
 * ship flies toward Orion through the real stars of `stars.json`. The stars are at rest; for each
 * one the ship's position gives its direction and distance, and the ship's speed then bends that
 * direction (aberration), shifts its color (Doppler) and changes its brightness (beaming). Every
 * effect comes from web/physics. The WebGL shader (StarflightGl) repeats `drawStars` on the GPU.
 */
import type { ParamSpec } from "../engine/codec";
import {
  aberrationAngle,
  beaming,
  dopplerFactor,
  observedWavelength,
} from "../../physics";
import { SUN_PEAK_NM } from "../../scenarios/effects/doppler";
import { shareAt, tableIndex, temperature } from "./light";

const DEG = Math.PI / 180;

// --- catalogue -------------------------------------------------------------------------------

export interface StarFile {
  count: number;
  orion: Record<string, number>;
  data: string;
}

/** Stars in the ship's axes (x right, y up, z ahead), brightest first. */
export interface Catalogue {
  count: number;
  /** Position at the start of the flight, light-years (x, y, z per star). */
  at: Float32Array;
  /** Temperature, K. */
  kelvin: Float32Array;
  /** Magnitude at the start, at rest. */
  mag: Float32Array;
  /** Orion's figure: pairs of star indexes. */
  lines: readonly (readonly [number, number])[];
}

/** Orion's stick figure, by Hipparcos number. */
const ORION_LINES = [
  [26207, 27989],
  [26207, 25336],
  [27989, 25336],
  [27989, 26727],
  [25336, 25930],
  [25930, 26311],
  [26311, 26727],
  [26727, 27366],
  [25930, 24436],
  [27366, 24436],
] as const;

export function readCatalogue(file: StarFile): Catalogue {
  const { count } = file;
  const bytes = Uint8Array.from(atob(file.data), (c) => c.charCodeAt(0));
  if (bytes.length !== count * 12)
    throw new RangeError(`star file holds ${bytes.length} bytes for ${count} stars`);
  const view = new DataView(bytes.buffer);
  const at = new Float32Array(count * 3);
  const kelvin = new Float32Array(count);
  const mag = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const ly = view.getUint16(i * 12 + 6, true) / 10;
    for (let k = 0; k < 3; k++)
      at[i * 3 + k] = (view.getInt16(i * 12 + 2 * k, true) / 32767) * ly;
    mag[i] = view.getInt16(i * 12 + 8, true) / 100;
    kelvin[i] = temperature(view.getInt16(i * 12 + 10, true) / 1000);
  }
  const index = (hip: number) => {
    const i = file.orion[hip];
    if (i === undefined) throw new RangeError(`star HIP ${hip} is missing`);
    return i;
  };
  return {
    count,
    at,
    kelvin,
    mag,
    lines: ORION_LINES.map(([a, b]) => [index(a), index(b)] as const),
  };
}

// --- state -----------------------------------------------------------------------------------

export type Params = {
  /** Speed as the gap 1 − β (P-7); 1 = at rest. */
  gp: number;
  /** Effects, 1 on, 0 off: aberration, Doppler, beaming. */
  ab: number;
  dp: number;
  bm: number;
  /** View direction, degrees from straight ahead (turning right). */
  lk: number;
  /** Orion's figure, 1 drawn. */
  kn: number;
};
export const EFFECTS = ["ab", "dp", "bm"] as const;
export type Effect = (typeof EFFECTS)[number];

export const SPECS: Record<keyof Params, ParamSpec> = {
  gp: { min: 0.001, max: 1, def: 0.1 },
  ab: { min: 0, max: 1, def: 1 },
  dp: { min: 0, max: 1, def: 1 },
  bm: { min: 0, max: 1, def: 1 },
  lk: { min: 0, max: 180, def: 0 },
  kn: { min: 0, max: 1, def: 1 },
};
/** Frames: 0 = at rest among the stars, 1 = from the ship. */
export const FRAMES = 2;

/** Slider position, thousandths of c, and back. */
export const MAX_SPEED = 999;
export const toGap = (thousandths: number): number =>
  (1000 - thousandths) / 1000;
export const fromGap = (gap: number): number => Math.round(1000 - gap * 1000);
export const SPEED_STOPS = [0, 500, 900, 990, 999] as const;
export const LOOK_STOPS = [0, 90, 180] as const;

/** "At 90% of c, where do the stars appear?" Spread as before, bunched ahead or pushed behind. */
export const PREDICTION = {
  gap: 0.1,
  options: ["same", "ahead", "behind"],
  correct: 1,
} as const;

export const DURATION = 12;
/** One animation second is this many years for the stars. */
export const YEARS_PER_SECOND = 5;

export const isOn = (v: number): boolean => v >= 0.5;

export interface View {
  /** Speed the picture is drawn for, as 1 − β: the ship's, or 1 at rest. */
  gap: number;
  ab: boolean;
  dp: boolean;
  bm: boolean;
  /** View direction, radians. */
  look: number;
  /** Distance flown, light-years. */
  flown: number;
}

/**
 * The picture at animation time `t`. `k` is the frame: 0 at rest among the stars, 1 from the ship.
 * While the frame switches it runs between them, and each in-between picture is the true one for
 * a ship at that share of the speed. Both frames look from the same point of the flight.
 */
export function scene(t: number, p: Params, k: number): View {
  const beta = 1 - p.gp;
  return {
    gap: k === 1 ? p.gp : 1 - beta * k,
    ab: isOn(p.ab),
    dp: isOn(p.dp),
    bm: isOn(p.bm),
    look: p.lk * DEG,
    flown: beta * YEARS_PER_SECOND * t,
  };
}

// --- picture ---------------------------------------------------------------------------------

/** Half the field of view, as a tangent: 80° across. */
export const HALF_VIEW = Math.tan(40 * DEG);

/** Screen place of a direction in the ship's axes, −1 to 1 each way; null behind the viewer. */
export function project(
  x: number,
  y: number,
  z: number,
  look: number,
): [number, number] | null {
  const sin = Math.sin(look);
  const cos = Math.cos(look);
  const depth = x * sin + z * cos;
  if (depth < 0.01) return null;
  return [(x * cos - z * sin) / depth / HALF_VIEW, y / depth / HALF_VIEW];
}

/** Point of light on the screen for a magnitude: diameter in CSS px and opacity. */
export const DOT = { size: 1, perMag: 0.55, faintest: 6.5, max: 8, fade: 0.2, full: 3, min: 0.02 } as const;
export const dotSize = (mag: number): number =>
  Math.min(DOT.size + DOT.perMag * Math.max(DOT.faintest - mag, 0), DOT.max);
export const dotAlpha = (mag: number): number =>
  Math.min(Math.max(1 - (mag - DOT.full) * DOT.fade, 0), 1);

export interface Seen {
  /** Apparent direction (unit vector, ship's axes). */
  dir: [number, number, number];
  /** Apparent magnitude in visible light. */
  mag: number;
  /** Apparent temperature, K. */
  kelvin: number;
}

/** One star as the view sees it. */
export function seeStar(cat: Catalogue, i: number, v: View): Seen {
  const x = cat.at[i * 3]!;
  const y = cat.at[i * 3 + 1]!;
  const z0 = cat.at[i * 3 + 2]!;
  const z = z0 - v.flown;
  const side = Math.hypot(x, y);
  const dist = Math.hypot(side, z);
  const theta = Math.atan2(side, z);
  const seen = aberrationAngle(theta, { gap: v.gap });
  const d = dopplerFactor(seen, { gap: v.gap });
  const shown = v.ab ? seen : theta;
  const across = side === 0 ? 0 : Math.sin(shown) / side;
  const kelvin = cat.kelvin[i]! * (v.dp ? d : 1);
  // Light received from one star grows by D² (each photon carries D times the energy, and D times
  // as many arrive); D⁴ is the brightness of a patch of sky, which also holds D² times the stars.
  const mag =
    cat.mag[i]! +
    5 * Math.log10(dist / Math.hypot(side, z0)) -
    (v.bm ? 5 * Math.log10(d) : 0) -
    (v.dp ? 2.5 * (shareAt(kelvin) - shareAt(cat.kelvin[i]!)) : 0);
  return { dir: [x * across, y * across, Math.cos(shown)], mag, kelvin };
}

/** Draws the `count` brightest stars of the catalogue: one call per dot on the screen (Canvas 2D). */
export function drawStars(
  cat: Catalogue,
  v: View,
  count: number,
  dot: (x: number, y: number, size: number, alpha: number, color: number) => void,
): void {
  for (let i = 0; i < Math.min(count, cat.count); i++) {
    const s = seeStar(cat, i, v);
    const alpha = dotAlpha(s.mag);
    if (alpha < DOT.min) continue;
    const at = project(...s.dir, v.look);
    if (!at || Math.abs(at[0]) > 1 || Math.abs(at[1]) > 1) continue;
    dot(at[0], at[1], dotSize(s.mag), alpha, Math.round(tableIndex(s.kelvin)));
  }
}

export type Segment = readonly [number, number, number, number];

/** Orion's figure on the screen; lines with an end behind the viewer are left out. */
export function figure(cat: Catalogue, v: View): Segment[] {
  return cat.lines.flatMap(([a, b]) => {
    const p = project(...seeStar(cat, a, v).dir, v.look);
    const q = project(...seeStar(cat, b, v).dir, v.look);
    return p && q ? [[...p, ...q] as const] : [];
  });
}

/** The circle 30° around straight ahead (`way` 1) or behind (−1), or null when not in view. */
export function ring(way: 1 | -1, look: number): [number, number][] | null {
  const r = Math.sin(CONE);
  const points = Array.from({ length: 48 }, (_, i) => {
    const a = (i * 2 * Math.PI) / 48;
    return project(r * Math.cos(a), r * Math.sin(a), way * Math.cos(CONE), look);
  });
  return points.every((p) => p !== null && Math.abs(p[0]) < 4)
    ? (points as [number, number][])
    : null;
}

// --- readings --------------------------------------------------------------------------------

export const CONE_DEG = 30;
const CONE = CONE_DEG * DEG;

export interface Side {
  /** Stars within 30° of this direction. */
  stars: number;
  doppler: number;
  /** Where a Sun-like star's brightest light lands, nm. */
  peak: number;
  /** Light from a patch of sky in this direction, visible or not, times that at rest. */
  brightness: number;
}
export interface Readings {
  ahead: Side;
  behind: Side;
  total: number;
}

/** What the picture shows straight ahead and straight behind; an effect that is off reads as at rest. */
export function readings(cat: Catalogue, v: View): Readings {
  // Where the 30° circles lie for someone at rest: undoing aberration is aberration seen backward.
  const speed = { gap: v.ab ? v.gap : 1 };
  const aheadCos = Math.cos(Math.PI - aberrationAngle(Math.PI - CONE, speed));
  const behindCos = Math.cos(Math.PI - aberrationAngle(CONE, speed));
  let ahead = 0;
  let behind = 0;
  for (let i = 0; i < cat.count; i++) {
    const z = cat.at[i * 3 + 2]! - v.flown;
    const cos = z / Math.hypot(cat.at[i * 3]!, cat.at[i * 3 + 1]!, z);
    if (cos >= aheadCos) ahead += 1;
    if (cos <= behindCos) behind += 1;
  }
  // D⁴ is two equal parts, and the picture has each one only while its effect is on: every star
  // sends D² more light (beaming), and the patch holds D² more stars (aberration).
  const part = (theta: number, on: boolean) =>
    Math.sqrt(beaming(theta, { gap: on ? v.gap : 1 }));
  const side = (stars: number, theta: number): Side => ({
    stars,
    doppler: dopplerFactor(theta, { gap: v.dp ? v.gap : 1 }),
    peak: observedWavelength(SUN_PEAK_NM, theta, { gap: v.dp ? v.gap : 1 }),
    brightness: part(theta, v.bm) * part(theta, v.ab),
  });
  return { ahead: side(ahead, 0), behind: side(behind, Math.PI), total: cat.count };
}

// --- frame rate ------------------------------------------------------------------------------

export const MIN_STARS = 1500;
/** Slowest frame that keeps every star: 50 fps. */
const SLOW_MS = 1000 / 50;

/** How many stars to draw next, given the typical frame of the last moments. */
export const nextCount = (count: number, frameMs: number): number =>
  frameMs > SLOW_MS ? Math.min(count, Math.max(MIN_STARS, Math.floor(count * 0.75))) : count;
