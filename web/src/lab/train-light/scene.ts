/**
 * Lab module 1, Train and light (docs/didactic-lab-spec.md): pure scene logic. A train at `tv`
 * (fraction of c) passes a platform; on board a ball is thrown forward at `bv` relative to the
 * train and a flashlight is switched on. The platform radar measures both. Every number comes
 * from web/physics (P-3: no literal physics).
 */
import type { ParamSpec } from "../engine/codec";
import {
  addVelocities,
  kilometersToMeters,
  lorentzEvent,
  SPEED_OF_LIGHT,
} from "../../physics";
import { positionInFrame } from "../engine/frames";

const HOUR = 3600;
/** km/h as a fraction of c. */
export const kilometersPerHourToBeta = (kmh: number): number =>
  kilometersToMeters(kmh) / HOUR / SPEED_OF_LIGHT;
/** A fraction of c in km/h. */
export const betaToKilometersPerHour = (beta: number): number =>
  (beta * SPEED_OF_LIGHT * HOUR) / kilometersToMeters(1);

export type Params = { tv: number; bv: number };

export const MAX_BETA = 0.99;
export const SPECS: Record<keyof Params, ParamSpec> = {
  tv: { min: 0, max: MAX_BETA, def: 0.8 },
  bv: { min: 0, max: MAX_BETA, def: 0.5 },
};

/** Frames: 0 = platform (the scene's ground frame), 1 = train. */
export const FRAMES = 2;

/** The spec's train stops: bullet train (300 km/h), 10%, 50%, 80%, 99% of c. */
export const TRAIN_STOPS = [
  { id: "bullet", beta: kilometersPerHourToBeta(300) },
  { id: "10", beta: 0.1 },
  { id: "50", beta: 0.5 },
  { id: "80", beta: 0.8 },
  { id: "99", beta: 0.99 },
] as const;

/** Ball stops: a thrown ball (100 km/h), 50% and 90% of c. */
export const BALL_STOPS = [
  { id: "throw", beta: kilometersPerHourToBeta(100) },
  { id: "50", beta: 0.5 },
  { id: "90", beta: 0.9 },
] as const;

/** The prediction: train at 80%, flashlight on. Options 180%, 100%, 20% of c; 100% is right. */
export const PREDICTION = {
  trainBeta: 0.8,
  options: [1.8, 1, 0.2],
  correct: 1,
} as const;

export interface Readings {
  /** What Newton's sum says the platform measures, fraction of c. */
  newtonBall: number;
  /** What the platform radar measures (relativistic sum), fraction of c. */
  ball: number;
  newtonLight: number;
  /** Always exactly 1. */
  light: number;
}

export function readings({ tv, bv }: Params): Readings {
  return {
    newtonBall: tv + bv,
    ball: addVelocities(bv, tv),
    newtonLight: 1 + tv,
    light: addVelocities(1, tv),
  };
}

/** Chart: measured ball speed against train speed for this ball speed — Newton's line and the real curve. */
export function chart(
  bv: number,
  n = 34,
): { tv: number; newton: number; real: number }[] {
  return Array.from({ length: n }, (_, i) => {
    const tv = (MAX_BETA * i) / (n - 1);
    return { tv, newton: tv + bv, real: addVelocities(bv, tv) };
  });
}

// --- animation -------------------------------------------------------------------------------

/** One animation second = 0.5 µs of physics, so light crosses the 600 m view in 4 s. */
export const SCALE = 0.5e-6;
export const DURATION = 4.4;
/** Half-width of the view, m. */
export const VIEW = 300;
/** Rest length of the train, m. */
export const TRAIN_LENGTH = 200;
/** The throw and the flash happen at the train's centre at t = 0, when it passes x = −VIEW/2. */
const START = -VIEW / 2;

/** Physical time (s, platform frame) of animation time tau. */
export const physicalTime = (tau: number): number => tau * SCALE;

/** Worldlines in the platform frame: x(t) in metres. */
export function worldlines({ tv, bv }: Params) {
  const v = tv * SPEED_OF_LIGHT;
  const w = addVelocities(bv, tv) * SPEED_OF_LIGHT;
  return {
    trainCentre: (t: number) => START + v * t,
    ball: (t: number) => START + w * t,
    light: (t: number) => START + SPEED_OF_LIGHT * t,
    /** The platform's ends and radar, at rest. */
    platform: [-VIEW * 0.9, VIEW * 0.9] as const,
  };
}

export interface Positions {
  train: readonly [number, number];
  platform: readonly [number, number];
  ball: number;
  light: number;
}

/**
 * Where everything is drawn at animation time `tau` in frame `frame` (0 platform, 1 train), m.
 * The train view Lorentz-transforms the platform-frame worldlines; both views start at the
 * throw/flash event and keep the train's centre (train view) at the same place on screen.
 */
export function positions(p: Params, frame: number, tau: number): Positions {
  const wl = worldlines(p);
  const half = (TRAIN_LENGTH * Math.sqrt(1 - p.tv * p.tv)) / 2;
  const t = physicalTime(tau);
  if (frame === 0 || p.tv === 0) {
    const c = wl.trainCentre(t);
    return {
      train: [c - half, c + half],
      platform: wl.platform,
      ball: wl.ball(t),
      light: wl.light(t),
    };
  }
  const [x0p, t0p] = lorentzEvent(START, 0, { beta: p.tv });
  const tp = t0p + t;
  const span: [number, number] = [-DURATION * SCALE * 4, DURATION * SCALE * 4];
  const at = (f: (s: number) => number) =>
    positionInFrame(f, tp, p.tv, span) - x0p + START;
  const c = at(wl.trainCentre);
  const restHalf = TRAIN_LENGTH / 2;
  return {
    train: [c - restHalf, c + restHalf],
    platform: [at(() => wl.platform[0]), at(() => wl.platform[1])],
    ball: at(wl.ball),
    light: at(wl.light),
  };
}
