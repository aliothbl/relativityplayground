/**
 * Light and orbits (SPEC fabric-light-orbits, techspec § Decisions). Every number shown comes from
 * one source: the light angle is web/src/physics `lightBending` (weak field, invariant) and the
 * drawn ray is a hyperbola with that same deflection times a printed display factor 10^k. Marbles
 * follow a Newtonian (weak-field) conic. Points are in view units (extent = 1, object at the origin,
 * x to the right, y up).
 */
import { type Body, GRAVITATIONAL_CONSTANT, lightBending, schwarzschildRadius } from "../../physics";

export type LaunchKind = "light" | "marble";
export interface Launch {
  kind: LaunchKind;
  /** Distance slider position 0 (edge of the view) … 1 (surface or horizon), log-spaced. */
  d: number;
  /** Marble speed as a multiple of the circular speed at its start (MIN_SPEED … MAX_SPEED). */
  f: number;
}

export const MIN_SPEED = 0.3;
export const MAX_SPEED = 1.8;
export const DEFAULT_LAUNCH: Readonly<Launch> = Object.freeze({ kind: "light", d: 0.6, f: 1 });

/** Drawn bends are made at least this big (when exaggerated) and at most this big. */
const MIN_DRAWN = (10 * Math.PI) / 180;
const MAX_DRAWN = (120 * Math.PI) / 180;
/** Above this angle (rad) the weak-field value underestimates the real bending noticeably. */
const WEAK_FIELD_LIMIT = 0.1;
/** Paths are drawn out to this radius (view units): past the corners of the ±1 square. */
const OUT = 1.5;

export type Point = readonly [number, number];

/** The smallest launch distance: the surface of a body, or the horizon of a black hole. */
export const minDistance = (body: Body): number => body.radius ?? schwarzschildRadius(body.mass);

export function distanceFromPosition(t: number, body: Body, extent: number): number {
  const lo = minDistance(body);
  const c = Math.min(1, Math.max(0, t));
  return Math.exp(Math.log(extent) + c * (Math.log(lo) - Math.log(extent)));
}

export function positionFromDistance(d: number, body: Body, extent: number): number {
  const lo = minDistance(body);
  const t = (Math.log(d) - Math.log(extent)) / (Math.log(lo) - Math.log(extent));
  return Math.min(1, Math.max(0, t));
}

/** Critical impact parameter of a black hole: rays closer than (3√3/2) r_s fall in. */
export const captureImpact = (mass: number): number => ((3 * Math.sqrt(3)) / 2) * schwarzschildRadius(mass);

export interface LightPath {
  outcome: "pass" | "captured" | "hits";
  /** b, m. */
  b: number;
  /** lightBending(b), rad; null when the ray does not pass. */
  deflection: number | null;
  /** The angle actually drawn: deflection × 10^factorExp, at most 120°. */
  drawnDeflection: number | null;
  factorExp: number;
  /** True when the weak-field value underestimates the real bending (2 r_s / b > 0.1 rad). */
  caveat: boolean;
  points: Point[];
}

/**
 * A hyperbola with focus at the origin, closest approach `rp` straight above it, total deflection
 * `delta` (rad): e = 1 / sin(δ/2), r(θ) = p / (1 + e cos θ), θ measured from +y. The curve is then
 * turned clockwise by δ/2 so the ray enters from the left horizontally and leaves bent down by δ.
 */
export function hyperbola(rp: number, delta: number, samples = 240): Point[] {
  const e = 1 / Math.sin(delta / 2);
  const p = rp * (1 + e);
  const limit = Math.acos(-1 / e); // asymptote angle
  const turn = delta / 2;
  const cos = Math.cos(turn);
  const sin = Math.sin(turn);
  const out: Point[] = [];
  for (let i = 0; i <= samples; i++) {
    // Cluster samples near the asymptotes, where r grows fast.
    const s = -1 + (2 * i) / samples;
    const theta = limit * Math.sin((s * Math.PI) / 2) * 0.99999;
    const r = p / (1 + e * Math.cos(theta));
    if (r > OUT || r <= 0) continue;
    const x = r * Math.sin(theta);
    const y = r * Math.cos(theta);
    out.push([x * cos + y * sin, -x * sin + y * cos]);
  }
  return out;
}

/** A spiral from `start` into radius `end` (view units): something falling into a black hole. */
function fallIn(start: Point, end: number, samples = 80): Point[] {
  const r0 = Math.hypot(start[0], start[1]);
  const a0 = Math.atan2(start[1], start[0]);
  const out: Point[] = [];
  for (let i = 0; i <= samples; i++) {
    const s = i / samples;
    const r = r0 + (end - r0) * s * s;
    const a = a0 - 1.6 * Math.PI * s;
    out.push([r * Math.cos(a), r * Math.sin(a)]);
  }
  return out;
}

export function lightPath(body: Body, b: number, extent: number): LightPath {
  const rs = schwarzschildRadius(body.mass);
  const y = b / extent;
  const radius = body.radius ?? null;
  const base = { b, deflection: null, drawnDeflection: null, factorExp: 0, caveat: false };
  if (radius === null && b < captureImpact(body.mass)) {
    // Straight in from the left, then into the horizon.
    const line: Point[] = [
      [-OUT, y],
      [-y * 1.2, y],
    ];
    return { ...base, outcome: "captured", points: [...line, ...fallIn([-y * 1.2, y], rs / extent).slice(1)] };
  }
  if (radius !== null && b < radius) {
    const x = -Math.sqrt(radius * radius - b * b) / extent;
    return {
      ...base,
      outcome: "hits",
      points: [
        [-OUT, y],
        [x, y],
      ],
    };
  }
  const deflection = lightBending(b, { mass: body.mass });
  const factorExp = deflection >= MIN_DRAWN ? 0 : Math.ceil(Math.log10(MIN_DRAWN / deflection));
  const drawnDeflection = Math.min(MAX_DRAWN, deflection * 10 ** factorExp);
  return {
    outcome: "pass",
    b,
    deflection,
    drawnDeflection,
    factorExp,
    caveat: deflection > WEAK_FIELD_LIMIT,
    points: hyperbola(y, drawnDeflection),
  };
}

export interface MarblePath {
  outcome: "orbit" | "escape" | "hits" | "captured";
  /** Seconds per orbit (outcome orbit), else null. */
  periodS: number | null;
  /** Closest approach of the conic, m. */
  periapsis: number;
  /** True when the Newtonian path is too close to a compact object to be trusted (< 10 r_s). */
  caveat: boolean;
  points: Point[];
}

/**
 * A marble launched at distance `d` (m) from the left, straight up (tangential), at f × circular
 * speed. Newtonian conic r(θ) = p / (1 + e cos(θ − ω)); the start is an apsis. It falls into a
 * black hole when its closest approach is inside 2 r_s (the capture limit of a marginally bound
 * orbit, L < 4GM/c).
 */
export function marblePath(body: Body, d: number, f: number, extent: number, samples = 360): MarblePath {
  const gm = GRAVITATIONAL_CONSTANT * body.mass;
  const rs = schwarzschildRadius(body.mass);
  const v = f * Math.sqrt(gm / d);
  const h = d * v;
  const energy = (v * v) / 2 - gm / d;
  const e = Math.sqrt(Math.max(0, 1 + (2 * energy * h * h) / (gm * gm)));
  const p = (h * h) / gm;
  const omega = f >= 1 ? Math.PI : 0; // start at periapsis (fast) or apoapsis (slow)
  const periapsis = p / (1 + e);
  const radius = body.radius ?? null;
  const r = (theta: number) => p / (1 + e * Math.cos(theta - omega));
  const at = (theta: number): Point => {
    const rr = r(theta) / extent;
    return [rr * Math.cos(theta), rr * Math.sin(theta)];
  };
  const caveat = periapsis < 10 * rs;
  const sweep = (stop: (rr: number) => boolean, span: number): Point[] => {
    const out: Point[] = [];
    for (let i = 0; i <= samples; i++) {
      const theta = Math.PI - (span * i) / samples; // clockwise from the start on the left
      const den = 1 + e * Math.cos(theta - omega);
      if (den <= 1e-9) break;
      const rr = r(theta);
      out.push(at(theta));
      if (stop(rr)) break;
    }
    return out;
  };

  if (radius === null && periapsis < 2 * rs) {
    const toPeri = sweep((rr) => rr <= 2 * rs, Math.PI);
    const last = toPeri[toPeri.length - 1] ?? at(Math.PI);
    return {
      outcome: "captured",
      periodS: null,
      periapsis,
      caveat: true,
      points: [...toPeri, ...fallIn(last, rs / extent).slice(1)],
    };
  }
  if (radius !== null && periapsis < radius) {
    return { outcome: "hits", periodS: null, periapsis, caveat, points: sweep((rr) => rr <= radius, 2 * Math.PI) };
  }
  if (e < 1) {
    const a = p / (1 - e * e);
    return {
      outcome: "orbit",
      periodS: 2 * Math.PI * Math.sqrt((a * a * a) / gm),
      periapsis,
      caveat,
      points: sweep(() => false, 2 * Math.PI),
    };
  }
  return { outcome: "escape", periodS: null, periapsis, caveat, points: sweep((rr) => rr / extent > OUT, 2 * Math.PI) };
}

/** Direction (rad) of the segment from point i to point j. */
export const heading = (a: Point, b: Point): number => Math.atan2(b[1] - a[1], b[0] - a[0]);

const isKind = (k: string | null): k is LaunchKind => k === "light" || k === "marble";

export function encodeLaunch(l: Launch | null, q: URLSearchParams): void {
  if (l === null) return;
  q.set("l", l.kind);
  q.set("ld", String(l.d));
  if (l.kind === "marble") q.set("lf", String(l.f));
}

export function decodeLaunch(q: URLSearchParams): Launch | null {
  const kind = q.get("l");
  if (!isKind(kind)) return null;
  const num = (s: string | null, fallback: number, lo: number, hi: number) => {
    if (s === null || s.trim() === "") return fallback;
    const n = Number(s);
    return Number.isFinite(n) && n >= lo && n <= hi ? n : fallback;
  };
  return {
    kind,
    d: num(q.get("ld"), DEFAULT_LAUNCH.d, 0, 1),
    f: kind === "marble" ? num(q.get("lf"), DEFAULT_LAUNCH.f, MIN_SPEED, MAX_SPEED) : DEFAULT_LAUNCH.f,
  };
}
