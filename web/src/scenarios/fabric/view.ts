/**
 * Geometry of the Spacetime Fabric view (techspec § Key Decisions). Every number comes from
 * web/src/physics (P-1); this module only frames and scales it for drawing.
 */
import {
  type Body,
  JULIAN_YEAR,
  buchdahlRadius,
  flammHeight,
  schwarzschildRadius,
  secondsLostPerYear,
} from "../../physics";
import { MAX_EXAGGERATION, type FabricState, objectMass, objectRadiusKm } from "./state";

/** The body drawn: a radius at or within Buchdahl's limit (9/8 r_s) collapses to a black hole. */
export function bodyOf(s: FabricState): Body {
  const mass = objectMass(s.object);
  if (s.radiusKm === null) return { mass, radius: null };
  const radius = s.radiusKm * 1000;
  return radius <= buchdahlRadius(mass) ? { mass, radius: null } : { mass, radius };
}

/** True when the object has a surface of its own but was compressed into a black hole. */
export const isCollapsed = (s: FabricState): boolean =>
  objectRadiusKm(s.object) !== null && bodyOf(s).radius === null;

/** Half-width of the view, m: 4 × max(R, 9/8 r_s), continuous through the collapse. */
export function viewExtent(body: Body): number {
  return 4 * Math.max(body.radius ?? 0, buchdahlRadius(body.mass));
}

/** Smallest radius drawn: the centre of a body, or the horizon of a black hole. */
export const innerRadius = (body: Body): number =>
  (body.radius ?? null) === null ? schwarzschildRadius(body.mass) : 0;

/** Depth below the rim of the view, m: z(extent) − z(r), r clamped to the horizon. */
export function depthAt(r: number, body: Body, extent: number): number {
  return flammHeight(extent, body) - flammHeight(Math.max(r, innerRadius(body)), body);
}

/** Largest power of ten that keeps the deepest point within one extent (no needles). */
export function maxExaggeration(body: Body, extent: number): number {
  const deepest = depthAt(0, body, extent);
  return Math.max(0, Math.min(MAX_EXAGGERATION, Math.floor(Math.log10(extent / deepest))));
}

/** Default power of ten: the deepest point at about a third of the extent, true scale if visible. */
export function autoExaggeration(body: Body, extent: number): number {
  const deepest = depthAt(0, body, extent);
  const e = Math.floor(Math.log10((0.35 * extent) / deepest));
  return Math.max(0, Math.min(maxExaggeration(body, extent), e));
}

/** The exaggeration actually drawn (and shown on screen). */
export function effectiveExaggeration(s: FabricState, body: Body, extent: number): number {
  const cap = maxExaggeration(body, extent);
  return s.exaggeration === null ? autoExaggeration(body, extent) : Math.min(s.exaggeration, cap);
}

/** Compress slider: 0 = the object's own radius, 1 = its Schwarzschild radius (log scale). */
export function radiusFromPosition(t: number, topKm: number, mass: number): number {
  const bottom = schwarzschildRadius(mass) / 1000;
  if (topKm <= bottom) return topKm;
  return Math.exp(Math.log(topKm) + t * (Math.log(bottom) - Math.log(topKm)));
}

export function positionFromRadius(radiusKm: number | null, topKm: number, mass: number): number {
  const bottom = schwarzschildRadius(mass) / 1000;
  if (radiusKm === null || topKm <= bottom) return 1;
  const t = (Math.log(radiusKm) - Math.log(topKm)) / (Math.log(bottom) - Math.log(topKm));
  return Math.min(1, Math.max(0, t));
}

/** Slider position at which the object collapses (9/8 r_s). */
export function collapsePosition(topKm: number, mass: number): number {
  return positionFromRadius(buchdahlRadius(mass) / 1000, topKm, mass);
}

/** Clock deficit 1 − dτ/dt at r (float64, no cancellation), r clamped to the horizon. */
export function deficitAt(r: number, body: Body): number {
  return secondsLostPerYear(Math.max(r, innerRadius(body)), body) / JULIAN_YEAR;
}

/**
 * log10 clock-deficit range of the scene, shared by the 3D mesh, the SVG and the legend: from the
 * grid's far corner (extent·√2, fastest clock) to the centre or the horizon (slowest).
 */
export function colorRange(body: Body, extent: number): { min: number; max: number } {
  return {
    min: Math.log10(deficitAt(extent * Math.SQRT2, body)),
    max: Math.log10(deficitAt(0, body)),
  };
}

export interface Mesh {
  /** Vertex positions, xyz per vertex, in view units (extent = 1; depth negative, scaled by 10^k). */
  positions: Float32Array;
  /** log10 clock deficit per vertex (for the color ramp). */
  logDeficit: Float64Array;
  /** 1 where the vertex lies inside a black hole's horizon, else 0. */
  inHorizon: Uint8Array;
  min: number;
  max: number;
}

/**
 * A square grid of (segments + 1)² vertices spanning ±extent. Heights and clock rates are computed
 * in float64 from web/src/physics; only the final positions are float32 (rendering).
 */
export function buildMesh(body: Body, extent: number, exaggeration: number, segments: number, reuse?: Mesh): Mesh {
  const n = segments + 1;
  // Reuse the previous arrays when the resolution is unchanged: no garbage during slider drags.
  const same = reuse !== undefined && reuse.logDeficit.length === n * n;
  const positions = same ? reuse.positions : new Float32Array(n * n * 3);
  const logDeficit = same ? reuse.logDeficit : new Float64Array(n * n);
  const inHorizon = same ? reuse.inHorizon : new Uint8Array(n * n);
  const scale = 10 ** exaggeration / extent;
  const rim = flammHeight(extent, body);
  const inner = innerRadius(body);
  const depthCache = new Map<number, [number, number]>(); // the grid is symmetric: radii repeat
  let min = Infinity;
  let max = -Infinity;
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const x = -1 + (2 * i) / segments;
      const y = -1 + (2 * j) / segments;
      const r = Math.hypot(x, y) * extent;
      const rc = Math.max(r, inner);
      let hit = depthCache.get(rc);
      if (!hit) {
        hit = [rim - flammHeight(rc, body), Math.log10(secondsLostPerYear(rc, body) / JULIAN_YEAR)];
        depthCache.set(rc, hit);
      }
      const k = j * n + i;
      positions[3 * k] = x;
      positions[3 * k + 1] = -hit[0] * scale;
      positions[3 * k + 2] = y;
      logDeficit[k] = hit[1];
      inHorizon[k] = r < inner ? 1 : 0;
      if (hit[1] < min) min = hit[1];
      if (hit[1] > max) max = hit[1];
    }
  }
  return { positions, logDeficit, inHorizon, min, max };
}

/** Side view: points (x, depth) across ±extent, in view units, for the SVG cross-section. */
export function crossSection(body: Body, extent: number, exaggeration: number, samples = 241): Array<[number, number]> {
  const scale = 10 ** exaggeration / extent;
  const rim = flammHeight(extent, body);
  const inner = innerRadius(body);
  const out: Array<[number, number]> = [];
  for (let i = 0; i < samples; i++) {
    const x = -1 + (2 * i) / (samples - 1);
    const r = Math.max(Math.abs(x) * extent, inner);
    out.push([x, -(rim - flammHeight(r, body)) * scale]);
  }
  return out;
}
