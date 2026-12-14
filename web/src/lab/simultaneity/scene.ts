/**
 * Lab module 3, Simultaneity (docs/didactic-lab-spec.md): pure scene logic. A train of rest
 * length `len` moves at `tv` (fraction of c) along a platform. At platform time 0 two lightning
 * bolts strike both ends of the train, while the person mid-train passes the person
 * mid-platform (the shared origin event). Every number comes from web/physics (P-3).
 *
 * The scene is described once, in the platform frame: everything in it moves uniformly (train,
 * people, light fronts), so each thing is a straight worldline given by two events. The train
 * view Lorentz-transforms those events; straight lines stay straight, so interpolating the
 * transformed events is exact.
 */
import type { ParamSpec } from "../engine/codec";
import {
  lorentzEvent,
  lorentzFactor,
  simultaneityOffset,
  SPEED_OF_LIGHT as C,
} from "../../physics";

export type Params = { tv: number; len: number };

export const MAX_BETA = 0.8;
export const SPECS: Record<keyof Params, ParamSpec> = {
  tv: { min: 0, max: MAX_BETA, def: 0.5 },
  /** Rest length of the train, m. */
  len: { min: 100, max: 400, def: 400 },
};

/** Frames: 0 = platform (the scene's ground frame), 1 = train. */
export const FRAMES = 2;

export const TRAIN_STOPS = [
  { id: "10", beta: 0.1 },
  { id: "50", beta: 0.5 },
  { id: "80", beta: 0.8 },
] as const;
export const LENGTH_STOPS = [100, 200, 400] as const;

/**
 * The prediction: "Who saw the strikes at the same time?" with the spec's train (400 m at
 * 0.5c). Options: only the platform person, only the train person, both; the platform is right.
 */
export const PREDICTION = {
  trainBeta: 0.5,
  options: ["platform", "train", "both"],
  correct: 0,
} as const;

/** The strikes in each frame: Δt = t(back) − t(front), s (0 on the platform). */
export function readings({ tv, len }: Params) {
  const gamma = lorentzFactor({ beta: tv });
  return {
    gamma,
    /** Length of the train seen from the platform, m. */
    platformLength: len / gamma,
    /** How much earlier the front strike happens in the train frame, s. */
    offset: simultaneityOffset(len, { beta: tv }),
  };
}

// --- worldlines ------------------------------------------------------------------------------

/** A point of the scene: a uniform worldline in the platform frame, x = x0 + v·t, from t = from. */
interface Line {
  x0: number;
  /** Speed, m/s (light fronts: ±c). */
  v: number;
  /** Platform time the thing appears (light fronts start at the strike). */
  from: number;
}

/** A platform-frame event seen in `frame` (0 platform, 1 train), origin at the shared event. */
export function toFrame(
  p: Params,
  frame: number,
  x: number,
  t: number,
): [number, number] {
  if (frame === 0 || p.tv === 0) return [x, t];
  return lorentzEvent(x, t, { beta: p.tv });
}

/** Where a line is at frame time t (null before it appears there, for lines that start). */
function at(p: Params, frame: number, l: Line, t: number): number | null {
  const t0 = Number.isFinite(l.from) ? l.from : 0;
  const [xa, ta] = toFrame(p, frame, l.x0 + l.v * t0, t0);
  const t1 = t0 + 1e-6;
  const [xb, tb] = toFrame(p, frame, l.x0 + l.v * t1, t1);
  if (Number.isFinite(l.from) && t < ta) return null;
  return xa + ((xb - xa) * (t - ta)) / (tb - ta);
}

function lines(p: Params) {
  const half = readings(p).platformLength / 2;
  const v = p.tv * C;
  return {
    trainBack: { x0: -half, v, from: -Infinity },
    trainFront: { x0: half, v, from: -Infinity },
    trainPerson: { x0: 0, v, from: -Infinity },
    platformPerson: { x0: 0, v: 0, from: -Infinity },
    /** Scorch marks the strikes leave on the track, at rest on the platform. */
    markBack: { x0: -half, v: 0, from: 0 },
    markFront: { x0: half, v: 0, from: 0 },
    /** The inward light fronts: from the back strike moving forward, from the front moving back. */
    lightBack: { x0: -half, v: C, from: 0 },
    lightFront: { x0: half, v: -C, from: 0 },
  } satisfies Record<string, Line>;
}

/** The four key events in the platform frame: [x, t] (m, s). */
export function events(p: Params) {
  const half = readings(p).platformLength / 2;
  const v = p.tv * C;
  const tFront = half / (C + v);
  const tBack = half / (C - v);
  return {
    strikeBack: [-half, 0] as [number, number],
    strikeFront: [half, 0] as [number, number],
    /** Both flashes reach the platform person together. */
    platformSees: [0, half / C] as [number, number],
    /** The train person meets the front flash first, then the back one. */
    trainSeesFront: [v * tFront, tFront] as [number, number],
    trainSeesBack: [v * tBack, tBack] as [number, number],
  };
}

/** The key events' times in `frame`, s. */
export function eventTimes(p: Params, frame: number) {
  const e = events(p);
  const t = (k: keyof typeof e) => toFrame(p, frame, ...e[k])[1];
  return {
    strikeBack: t("strikeBack"),
    strikeFront: t("strikeFront"),
    platformSees: t("platformSees"),
    trainSeesFront: t("trainSeesFront"),
    trainSeesBack: t("trainSeesBack"),
  };
}

// --- animation -------------------------------------------------------------------------------

export const DURATION = 6;
/** Half-width of the view, m. */
export const VIEW = 320;
/** Light-metres of pre-roll before the earliest strike. */
const PRE = 40;
const POST = 40;

/**
 * Animation clock → frame time. Both frames share one mapping so a paused link means the same
 * instant in either view: it starts before the earliest strike (the front one, in the train
 * frame) and ends after the last flash is seen (the train person's back flash).
 */
export function timeline(p: Params) {
  const ts = [0, 1].map((f) => eventTimes(p, f));
  const start = Math.min(...ts.map((x) => x.strikeFront)) - PRE / C;
  const end =
    Math.max(...ts.map((x) => Math.max(x.trainSeesBack, x.platformSees))) +
    POST / C;
  return { start, end, scale: (end - start) / DURATION };
}

/** Frame time (s) of animation time tau. */
export const frameTime = (p: Params, tau: number): number => {
  const { start, scale } = timeline(p);
  return start + tau * scale;
};

/**
 * Camera: the platform view centres the span from the back strike to where the train person
 * sees the back flash; the train view centres the train. A per-frame shift only, never a motion.
 */
function camera(p: Params, frame: number): number {
  if (frame === 1 && p.tv !== 0) return 0;
  const e = events(p);
  return (e.strikeBack[0] + e.trainSeesBack[0]) / 2;
}

export interface Positions {
  train: readonly [number, number];
  trainPerson: number;
  platformPerson: number;
  /** Scorch marks on the track (null before the strike in this frame). */
  marks: readonly [number | null, number | null];
  /** Light fronts (null before their strike in this frame). */
  lights: readonly [number | null, number | null];
  /** Has each strike happened yet in this frame (front, back)? */
  struck: { front: boolean; back: boolean };
  /** Has each person seen each flash yet? */
  seen: {
    platform: { front: boolean; back: boolean };
    train: { front: boolean; back: boolean };
  };
  /** Posts along the platform (every 50 m, at rest on the platform). */
  posts: number[];
  /** Frame time, s. */
  t: number;
}

/** Platform posts, platform frame, m. */
export const POSTS = Array.from({ length: 41 }, (_, i) => -1000 + 50 * i);

export function positions(p: Params, frame: number, tau: number): Positions {
  const t = frameTime(p, tau);
  const l = lines(p);
  const shift = camera(p, frame);
  const move = (x: number | null) => (x === null ? null : x - shift);
  const solid = (k: keyof typeof l) => (at(p, frame, l[k], t) ?? NaN) - shift;
  const ts = eventTimes(p, frame);
  // A front exists from its strike until it reaches the middle of the train or the platform
  // person, whichever is later; after that it has left the story.
  const lightUntil = Math.max(ts.platformSees, ts.trainSeesBack);
  const light = (k: "lightBack" | "lightFront") =>
    t > lightUntil ? null : move(at(p, frame, l[k], t));
  return {
    train: [solid("trainBack"), solid("trainFront")],
    trainPerson: solid("trainPerson"),
    platformPerson: solid("platformPerson"),
    marks: [
      move(at(p, frame, l.markBack, t)),
      move(at(p, frame, l.markFront, t)),
    ],
    lights: [light("lightBack"), light("lightFront")],
    struck: { front: t >= ts.strikeFront, back: t >= ts.strikeBack },
    seen: {
      platform: { front: t >= ts.platformSees, back: t >= ts.platformSees },
      train: { front: t >= ts.trainSeesFront, back: t >= ts.trainSeesBack },
    },
    posts: POSTS.map(
      (x) => (at(p, frame, { x0: x, v: 0, from: -Infinity }, t) ?? NaN) - shift,
    ),
    t,
  };
}
