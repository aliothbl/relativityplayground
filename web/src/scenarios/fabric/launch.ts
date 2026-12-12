/**
 * Light and orbits (SPEC fabric-light-orbits, techspec § Decisions). Every number shown comes from
 * one source: the light angle is web/src/physics `lightBending` (weak field, invariant) and the
 * drawn ray turns by that same angle times a printed display factor 10^k. Marbles are drawn on a
 * Newtonian (weak-field) conic; black-hole capture is decided exactly. Points are in view units (extent = 1, object at the origin,
 * x to the right, y up).
 */
import { type Body, GRAVITATIONAL_CONSTANT, SPEED_OF_LIGHT, lightBending, schwarzschildRadius } from "../../physics";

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

/** Bends smaller than VISIBLE are enlarged by a power of ten into (VISIBLE, MAX_ENLARGED]. */
const VISIBLE = (6 * Math.PI) / 180;
const MAX_ENLARGED = (60 * Math.PI) / 180;
/** Above this angle (rad) the weak-field value underestimates the real bending noticeably. */
const WEAK_FIELD_LIMIT = 0.1;
/** Half-size of the drawn view (view units, extent = 1); straight parts run out to its edge. */
export const VIEW = 1.35;
/** Escaping marbles are drawn out to this radius (view units), past the view's corners. */
const OUT = 2;

export type Point = readonly [number, number];

/**
 * The smallest launch distance. Light: the surface, but never inside the photon sphere (1.5 r_s) of a
 * star squeezed below it, since no ray from far away turns around there (just outside it, so the
 * end of the slider is a pass, never the capture boundary itself); for a black hole the horizon.
 * Marbles: the surface, but never inside 3 r_s (the innermost stable circular orbit of a black hole),
 * so that even MAX_SPEED × circular speed stays below c (≈ 0.73 c at 3 r_s) for compact stars too.
 */
export function minDistance(body: Body, kind: LaunchKind): number {
  const rs = schwarzschildRadius(body.mass);
  const photonSphere = 1.5 * rs;
  if (kind === "marble") return Math.max(body.radius ?? 0, 3 * rs);
  if (body.radius != null) return Math.max(body.radius, photonSphere * (1 + 1e-6));
  return rs;
}

/** Log-spaced from the view's edge (t = 0) to the smallest distance (t = 1); exact at both ends. */
export function distanceFromPosition(t: number, body: Body, extent: number, kind: LaunchKind): number {
  const lo = minDistance(body, kind);
  const c = Math.min(1, Math.max(0, t));
  if (c === 0) return extent;
  if (c === 1) return lo;
  return Math.exp(Math.log(extent) + c * (Math.log(lo) - Math.log(extent)));
}

export function positionFromDistance(d: number, body: Body, extent: number, kind: LaunchKind): number {
  const lo = minDistance(body, kind);
  const t = (Math.log(d) - Math.log(extent)) / (Math.log(lo) - Math.log(extent));
  return Math.min(1, Math.max(0, t));
}

/** Impact parameter of a ray whose closest approach is r0 (Schwarzschild): b = r0 / √(1 − r_s/r0). */
export const impactParameter = (r0: number, mass: number): number => r0 / Math.sqrt(1 - schwarzschildRadius(mass) / r0);

/** Critical impact parameter of a black hole: rays with b below (3√3/2) r_s fall in. */
export const captureImpact = (mass: number): number => ((3 * Math.sqrt(3)) / 2) * schwarzschildRadius(mass);

export interface LightPath {
  outcome: "pass" | "captured" | "hits";
  /** Closest approach r0, m (what the slider sets). */
  r0: number;
  /** Impact parameter b, m; null when the ray does not pass. */
  b: number | null;
  /** lightBending(b), rad; null when the ray does not pass. */
  deflection: number | null;
  /** The angle actually drawn: exactly deflection × 10^factorExp. */
  drawnDeflection: number | null;
  factorExp: number;
  /** True when the weak-field value underestimates the real bending (above 0.1 rad). */
  caveat: boolean;
  points: Point[];
}

/** Distance from p along unit direction (dx, dy) to the edge of the ±VIEW square. */
function toEdge([x, y]: Point, dx: number, dy: number): number {
  let t = Infinity;
  if (dx > 1e-12) t = Math.min(t, (VIEW - x) / dx);
  if (dx < -1e-12) t = Math.min(t, (-VIEW - x) / dx);
  if (dy > 1e-12) t = Math.min(t, (VIEW - y) / dy);
  if (dy < -1e-12) t = Math.min(t, (-VIEW - y) / dy);
  return Math.max(0, t);
}

/**
 * A bent ray that turns by exactly `delta` (rad): in from the left at height `rho`, along an arc of
 * radius `rho` around the object (closest approach rho), out in a straight line turned down by delta.
 * Both straight parts reach the view's edge, so the visible turn is the stated angle.
 */
export function bentRay(rho: number, delta: number, samples = 64): Point[] {
  const out: Point[] = [[-VIEW, rho]];
  for (let i = 0; i <= samples; i++) {
    const a = Math.PI / 2 - (delta * i) / samples; // clockwise around the object
    out.push([rho * Math.cos(a), rho * Math.sin(a)]);
  }
  const end = out[out.length - 1] as Point;
  const dx = Math.cos(-delta);
  const dy = Math.sin(-delta);
  const t = toEdge(end, dx, dy);
  out.push([end[0] + t * dx, end[1] + t * dy]);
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

/**
 * A light ray whose closest approach to the centre is `r0` (m). Inside the photon sphere (1.5 r_s,
 * i.e. b < (3√3/2) r_s) a black hole captures it; below a body's radius it hits the surface (API
 * only: the slider stops at the surface, so the panel never shows it for light). Otherwise the angle shown is lightBending(b) for b = impactParameter(r0) (invariant).
 */
export function lightPath(body: Body, r0: number, extent: number): LightPath {
  const rs = schwarzschildRadius(body.mass);
  const rho = r0 / extent;
  const radius = body.radius ?? null;
  const base = { r0, b: null, deflection: null, drawnDeflection: null, factorExp: 0, caveat: false };
  if (radius === null && r0 <= 1.5 * rs) {
    const entry: Point = [-rho * 1.2, rho];
    return { ...base, outcome: "captured", points: [[-VIEW, rho], ...fallIn(entry, rs / extent)] };
  }
  if (radius !== null && r0 < radius) {
    return {
      ...base,
      outcome: "hits",
      points: [
        [-VIEW, rho],
        [-Math.sqrt(radius * radius - r0 * r0) / extent, rho],
      ],
    };
  }
  const b = impactParameter(r0, body.mass);
  const deflection = lightBending(b, { mass: body.mass });
  const factorExp = deflection >= VISIBLE ? 0 : Math.floor(Math.log10(MAX_ENLARGED / deflection));
  const drawnDeflection = deflection * 10 ** factorExp;
  return {
    outcome: "pass",
    r0,
    b,
    deflection,
    drawnDeflection,
    factorExp,
    caveat: deflection > WEAK_FIELD_LIMIT,
    points: bentRay(rho, drawnDeflection),
  };
}

/**
 * Does a body launched tangentially at d with local speed v (m/s, measured by a static observer)
 * get down to radius `inner` (m, r_s ≤ inner < d)? Exact for Schwarzschild: L = γ v d,
 * E² = (1 − r_s/d) γ², effective potential V(r) = (1 − r_s/r)(1 + L²/(c² r²)). It does when it
 * starts moving inwards and no barrier V(r) ≥ E² stands between d and `inner`. Throws for v ≥ c.
 */
export function reaches(d: number, v: number, mass: number, inner: number): boolean {
  const rs = schwarzschildRadius(mass);
  const beta = v / SPEED_OF_LIGHT;
  if (!(beta >= 0 && beta < 1)) throw new RangeError(`launch speed must be in [0, c), got ${beta} c`);
  const gamma2 = 1 / (1 - beta * beta);
  const l2 = gamma2 * beta * beta * d * d; // (L / c)², m²
  const energy2 = (1 - rs / d) * gamma2;
  const potential = (r: number) => (1 - rs / r) * (1 + l2 / (r * r));
  if (potential(d * (1 - 1e-7)) >= energy2) return false; // d is a closest approach: it moves out
  for (let i = 1; i <= 4000; i++) {
    const r = d * Math.exp((Math.log(inner) - Math.log(d)) * (i / 4000));
    if (potential(r) >= energy2) return false;
  }
  return true;
}

/** Does a marble launched tangentially at d with speed v fall into a black hole? `reaches` the horizon. */
export const fallsIn = (d: number, v: number, mass: number): boolean => reaches(d, v, mass, schwarzschildRadius(mass));

export interface MarblePath {
  outcome: "orbit" | "escape" | "hits" | "captured";
  /** Seconds per orbit (outcome orbit), else null. */
  periodS: number | null;
  /** Closest approach of the conic, m. */
  periapsis: number;
  /** True when relativity, not the Newtonian conic, decided the outcome (drawn as a fall). */
  exact: boolean;
  /** True when the drawn Newtonian path is too close to a compact object to be trusted (< 10 r_s). */
  caveat: boolean;
  points: Point[];
}

/**
 * A marble launched at distance `d` (m) from the left, straight up (tangential), at f × circular
 * speed √(GM/d). Drawn as a Newtonian conic r(θ) = p / (1 + e cos(θ − ω)) (the start is an apsis).
 * Whether it ends on the object is decided exactly by `reaches`: a black hole captures it, a star's
 * surface stops it. When only the exact rule says so (close to compact stars), the path is drawn as a
 * fall onto the surface instead of the conic.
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
  // The launch point is an apsis: the periapsis when f ≥ 1 (exactly d, so a surface launch never
  // rounds into a hit), else the far point and the periapsis is the other end.
  const periapsis = f >= 1 ? d : p / (1 + e);
  const radius = body.radius ?? null;
  const r = (theta: number) => p / (1 + e * Math.cos(theta - omega));
  const at = (theta: number): Point => {
    const rr = r(theta) / extent;
    return [rr * Math.cos(theta), rr * Math.sin(theta)];
  };
  const caveat = periapsis < 10 * rs;
  /** Clockwise from the start on the left; stops on the circle of radius `stop` (m) when it crosses it. */
  const sweep = (stop: number | null): Point[] => {
    const rAt = (theta: number) => (1 + e * Math.cos(theta - omega) > 1e-9 ? r(theta) : Infinity);
    const past = (rr: number) => stop !== null && (stop <= d ? rr <= stop : rr >= stop);
    const out: Point[] = [];
    for (let i = 0; i <= samples; i++) {
      const theta = Math.PI - (2 * Math.PI * i) / samples;
      const rr = rAt(theta);
      if (i > 0 && stop !== null && past(rr)) {
        // The crossing lies between the previous sample and this one: bisect for its angle.
        let lo = Math.PI - (2 * Math.PI * (i - 1)) / samples;
        let hi = theta;
        for (let k = 0; k < 50; k++) {
          const mid = (lo + hi) / 2;
          if (past(rAt(mid))) hi = mid;
          else lo = mid;
        }
        out.push([(stop / extent) * Math.cos(hi), (stop / extent) * Math.sin(hi)]);
        break;
      }
      if (!Number.isFinite(rr)) break;
      out.push(at(theta));
    }
    return out;
  };

  const start = at(Math.PI);
  if (radius === null && fallsIn(d, v, body.mass)) {
    const points = fallIn(start, rs / extent);
    return { outcome: "captured", periodS: null, periapsis, exact: true, caveat: false, points };
  }
  if (radius !== null && periapsis < radius) {
    // From the surface itself (d = R, f < 1) it drops straight back: the path is just the start.
    return { outcome: "hits", periodS: null, periapsis, exact: false, caveat, points: sweep(radius) };
  }
  if (radius !== null && d > radius && reaches(d, v, body.mass, radius)) {
    const points = fallIn(start, radius / extent);
    return { outcome: "hits", periodS: null, periapsis, exact: true, caveat: false, points };
  }
  if (e < 1) {
    const a = p / (1 - e * e);
    return {
      outcome: "orbit",
      periodS: 2 * Math.PI * Math.sqrt((a * a * a) / gm),
      periapsis,
      exact: false,
      caveat,
      points: sweep(null),
    };
  }
  return { outcome: "escape", periodS: null, periapsis, exact: false, caveat, points: sweep(OUT * extent) };
}

/** Direction (rad) of the segment from point a to point b. */
export const heading = (a: Point, b: Point): number => Math.atan2(b[1] - a[1], b[0] - a[0]);

const isKind = (k: string | null): k is LaunchKind => k === "light" || k === "marble";

export function encodeLaunch(l: Launch | null, q: URLSearchParams): void {
  if (l === null) return;
  q.set("l", l.kind);
  q.set("ld", String(+l.d.toFixed(4)));
  if (l.kind === "marble") q.set("lf", String(+l.f.toFixed(2)));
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
