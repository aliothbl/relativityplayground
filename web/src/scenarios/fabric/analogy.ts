/**
 * The Analogy view (rubber sheet): a picture, not physics (SPEC fabric-analogy-view, techspec).
 * Height is a scaled, softened Newtonian potential summed over up to 3 objects,
 * z = −k Σ wᵢ / √(rᵢ² + ε²), on the same [−1, 1]² plane as the Real-shape view.
 * Weights are relative (1, 2, 3): the analogy is not to scale, so real mass ratios are not used.
 */

export type Weight = 1 | 2 | 3;
export interface AnalogyObject {
  weight: Weight;
  /** Position on the plane, each in [−LIMIT, LIMIT], rounded to 2 decimals (URL-exact). */
  x: number;
  y: number;
}

export const MAX_OBJECTS = 3;
export const LIMIT = 0.9;
/** Softening: keeps the centre of a well finite (w/ε there). */
export const SOFTENING = 0.25;
/** Height per unit of potential; the sheet is scaled down only if a stack would go deeper than 1. */
export const K = 0.07;
/** Samples per side for the sheet's frame (flattest point, depth cap): same for every renderer. */
const FRAME_SAMPLES = 65;

export const DEFAULT_ANALOGY: readonly AnalogyObject[] = Object.freeze([
  Object.freeze({ weight: 3 as Weight, x: -0.3, y: 0 }),
  Object.freeze({ weight: 1 as Weight, x: 0.45, y: 0.15 }),
]);

/** Where new objects go: the first spot not too close to an existing object. */
const SPOTS: ReadonlyArray<readonly [number, number]> = [
  [-0.3, 0],
  [0.45, 0.15],
  [0.05, -0.5],
  [-0.5, 0.5],
  [0.5, -0.45],
  [0, 0.55],
];

/** Ball radius in plane units, the same in the SVG map and the 3D scene. */
export const ballRadius = (weight: Weight): number => 0.045 + 0.02 * weight;

export const isWeight = (w: number): w is Weight => w === 1 || w === 2 || w === 3;
const round2 = (v: number): number => Math.round(v * 100) / 100 + 0; // + 0: no -0 (URL-exact)
const clamp = (v: number): number => Math.min(LIMIT, Math.max(-LIMIT, v));

/** Σ wᵢ / √(rᵢ² + ε²) at (x, y). */
export function potential(x: number, y: number, objects: readonly AnalogyObject[]): number {
  let p = 0;
  for (const o of objects) p += o.weight / Math.sqrt((x - o.x) ** 2 + (y - o.y) ** 2 + SOFTENING ** 2);
  return p;
}

export interface Frame {
  /** Potential at the flattest sampled point (height 0 there). */
  base: number;
  /** Height per unit of potential: K, or less when a stack would go deeper than 1. */
  scale: number;
}

/** The sheet's reference: flattest point at height 0, deepest point at most 1 below. */
export function analogyFrame(objects: readonly AnalogyObject[]): Frame {
  let lo = Infinity;
  let hi = -Infinity;
  const consider = (x: number, y: number) => {
    const p = potential(x, y, objects);
    if (p < lo) lo = p;
    if (p > hi) hi = p;
  };
  for (let j = 0; j < FRAME_SAMPLES; j++) {
    for (let i = 0; i < FRAME_SAMPLES; i++) {
      consider(-1 + (2 * i) / (FRAME_SAMPLES - 1), -1 + (2 * j) / (FRAME_SAMPLES - 1));
    }
  }
  for (const o of objects) consider(o.x, o.y); // the bottom of each well, even between samples
  if (!Number.isFinite(lo)) return { base: 0, scale: K };
  const deepest = (hi - lo) * K;
  return { base: lo, scale: deepest > 1 ? 1 / (hi - lo) : K };
}

/** Depth below the flattest point (0 … 1) at (x, y); clamped because the frame is sampled. */
export const depthAt = (x: number, y: number, objects: readonly AnalogyObject[], frame: Frame): number =>
  Math.min(1, Math.max(0, (potential(x, y, objects) - frame.base) * frame.scale));

export interface Sheet {
  /** xyz per vertex, same layout as view.ts buildMesh: x, −depth, y. */
  positions: Float32Array;
  /** Depth 0 … 1 per vertex (shading). */
  depth: Float32Array;
}

/** A (segments + 1)² vertex sheet over [−1, 1]²; reuses `reuse`'s arrays when the size matches. */
export function buildSheet(objects: readonly AnalogyObject[], segments: number, reuse?: Sheet): Sheet {
  const n = segments + 1;
  const same = reuse !== undefined && reuse.depth.length === n * n;
  const positions = same ? reuse.positions : new Float32Array(n * n * 3);
  const depth = same ? reuse.depth : new Float32Array(n * n);
  const frame = analogyFrame(objects);
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const x = -1 + (2 * i) / segments;
      const y = -1 + (2 * j) / segments;
      const d = depthAt(x, y, objects, frame);
      const k = j * n + i;
      positions[3 * k] = x;
      positions[3 * k + 1] = -d;
      positions[3 * k + 2] = y;
      depth[k] = d;
    }
  }
  return { positions, depth };
}

export function addObject(objects: readonly AnalogyObject[], weight: Weight = 2): AnalogyObject[] {
  if (objects.length >= MAX_OBJECTS) return [...objects];
  const free = SPOTS.find(([x, y]) => objects.every((o) => Math.hypot(o.x - x, o.y - y) > 0.3)) ?? [0, 0];
  return [...objects, { weight, x: free[0], y: free[1] }];
}

/** Removes object `i`; the last object stays (an empty sheet shows nothing to compare). */
export function removeObject(objects: readonly AnalogyObject[], i: number): AnalogyObject[] {
  if (objects.length <= 1) return [...objects];
  return objects.filter((_, k) => k !== i);
}

/** Moves object `i`, clamped to the plane; a non-finite coordinate keeps the old one. */
export function moveObject(objects: readonly AnalogyObject[], i: number, x: number, y: number): AnalogyObject[] {
  return objects.map((o, k) =>
    k === i
      ? { ...o, x: Number.isFinite(x) ? round2(clamp(x)) : o.x, y: Number.isFinite(y) ? round2(clamp(y)) : o.y }
      : o,
  );
}

export function setWeight(objects: readonly AnalogyObject[], i: number, weight: Weight): AnalogyObject[] {
  return objects.map((o, k) => (k === i ? { ...o, weight } : o));
}

/** URL form: `w,x,y;w,x,y`. */
export const encodeAnalogy = (objects: readonly AnalogyObject[]): string =>
  objects.map((o) => `${o.weight},${o.x},${o.y}`).join(";");

/** Parses the URL form; anything unreadable gives undefined (the caller falls back to the default). */
export function decodeAnalogy(text: string | null): AnalogyObject[] | undefined {
  if (text === null || text === "") return undefined;
  const parts = text.split(";");
  if (parts.length > MAX_OBJECTS) return undefined;
  const out: AnalogyObject[] = [];
  for (const part of parts) {
    const fields = part.split(",");
    if (fields.length !== 3 || fields.some((f) => f.trim() === "")) return undefined;
    const [w, x, y] = fields.map(Number) as [number, number, number];
    if (!isWeight(w) || !(Math.abs(x) <= LIMIT) || !(Math.abs(y) <= LIMIT)) return undefined;
    out.push({ weight: w, x: round2(x), y: round2(y) });
  }
  return out;
}
