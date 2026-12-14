/**
 * Lab module 2, Light clock (docs/didactic-lab-spec.md): pure scene logic. Two identical clocks
 * — two mirrors `d` metres apart with a photon bouncing between them, one round trip = one tick
 * — one on a train at `tv` (fraction of c), one on the platform. Both start together at the
 * same event (the train clock passes the platform clock at t = 0).
 *
 * The scene is described once, in the platform frame, as the photons' bounce events; the train
 * view is the Lorentz transformation of those same events (photons move in straight lines
 * between bounces in every frame, so interpolating between transformed events is exact). Every
 * number comes from web/physics (P-3: no literal physics).
 */
import type { ParamSpec } from "../engine/codec";
import {
  lightClock,
  lorentzEvent,
  lorentzFactor,
  SPEED_OF_LIGHT,
} from "../../physics";
import { positionInFrame } from "../engine/frames";

export type Params = { tv: number; d: number };

export const MAX_BETA = 0.99;
export const SPECS: Record<keyof Params, ParamSpec> = {
  tv: { min: 0, max: MAX_BETA, def: 0.6 },
  /** Distance between the mirrors, m. */
  d: { min: 15, max: 45, def: 30 },
};

/** Frames: 0 = platform (the scene's ground frame), 1 = train. */
export const FRAMES = 2;

/** Train speed stops: 10%, 60% (γ = 1.25), 86.6% (γ = 2), 99% of c. */
export const TRAIN_STOPS = [
  { id: "10", beta: 0.1 },
  { id: "60", beta: 0.6 },
  { id: "87", beta: 0.866 },
  { id: "99", beta: 0.99 },
] as const;

/** Mirror distance stops, m. */
export const MIRROR_STOPS = [15, 30, 45] as const;

/**
 * The prediction: "Which clock ticks slower, seen from the platform?" with the train at 60%.
 * Options: the train's clock, the platform's clock, both the same; the train's is right.
 */
export const PREDICTION = {
  trainBeta: 0.6,
  options: ["train", "platform", "same"],
  correct: 0,
} as const;

/** Live numbers of the clock pair: the light clock's triangle and γ (from web/physics). */
export function readings({ tv, d }: Params) {
  return { ...lightClock(d, { beta: tv }), gamma: lorentzFactor({ beta: tv }) };
}

// --- animation -------------------------------------------------------------------------------

/** On screen light moves 60 m per animation second: 1 animation s = 60/c s of physics. */
export const SCALE = 60 / SPEED_OF_LIGHT;
/** 312 light-metres: five ticks of the 30 m platform clock, four of the train clock at 60%. */
export const DURATION = 5.2;
/** Half-width of the view, m. */
export const VIEW = 215;
/** Where both clocks start (the shared start event), m, platform frame. */
export const START = -155;
/** Rest length of the train car and width of a mirror, m. */
export const CAR_LENGTH = 100;
export const MIRROR_WIDTH = 30;
/** The platform's ends and its posts, platform frame, m. */
export const PLATFORM: readonly [number, number] = [-VIEW + 5, VIEW - 5];
export const POSTS = Array.from({ length: 9 }, (_, i) => -200 + 50 * i);

/** Physical time (s, in the displayed frame) of animation time tau. */
export const physicalTime = (tau: number): number => tau * SCALE;

/**
 * Screen position of the shared start event in each frame. In the train frame the camera sits
 * so that the platform clock ends where the train clock ends in the platform view (the two
 * views mirror each other; at tv = 0 they coincide).
 */
const anchor = (p: Params, frame: number): number =>
  frame === 0 ? START : START + p.tv * SPEED_OF_LIGHT * physicalTime(DURATION);

/** A platform-frame event (x, t) seen in `frame`, shifted so the start event is at the anchor. */
export function toFrame(
  p: Params,
  frame: number,
  x: number,
  t: number,
): [number, number] {
  if (frame === 0 || p.tv === 0) return [x - START + anchor(p, frame), t];
  const [xp, tp] = lorentzEvent(x - START, t, { beta: p.tv });
  return [xp + anchor(p, frame), tp];
}

/** A bounce of a clock's photon: where and when (in the displayed frame) and at which mirror. */
export interface Bounce {
  x: number;
  t: number;
  /** Height above the bottom mirror, m: 0 or d. */
  h: number;
}

/**
 * Bounce events of a clock moving at `beta` (platform frame), seen in `frame`, up to frame time
 * `until` plus one more (so the current segment is always bracketed).
 */
export function bounces(
  p: Params,
  frame: number,
  beta: number,
  until: number,
): Bounce[] {
  const half = readings({ tv: beta, d: p.d }).observedTick / 2;
  const out: Bounce[] = [];
  for (let k = 0; k < 10_000; k++) {
    const t = k * half;
    const [x, tf] = toFrame(p, frame, START + beta * SPEED_OF_LIGHT * t, t);
    out.push({ x, t: tf, h: k % 2 === 1 ? p.d : 0 });
    if (tf > until) break;
  }
  return out;
}

export interface ClockView {
  /** Photon (and clock) position now: x on screen, h above the bottom mirror, m. */
  x: number;
  h: number;
  /** Completed round trips. */
  ticks: number;
  /** The zigzag so far: bounce points then the photon. */
  trail: [number, number][];
  /** Half-width of the mirrors as drawn in this frame, m. */
  mirrorHalf: number;
}

function clockView(
  p: Params,
  frame: number,
  beta: number,
  t: number,
  movingInFrame: number,
): ClockView {
  const ev = bounces(p, frame, beta, t);
  let i = 0;
  while (i + 1 < ev.length && (ev[i + 1] as Bounce).t <= t) i++;
  const a = ev[i] as Bounce;
  const b = ev[Math.min(i + 1, ev.length - 1)] as Bounce;
  const u = b.t > a.t ? Math.min(Math.max((t - a.t) / (b.t - a.t), 0), 1) : 0;
  const x = a.x + (b.x - a.x) * u;
  const h = a.h + (b.h - a.h) * u;
  return {
    x,
    h,
    ticks: Math.floor(i / 2),
    trail: [
      ...ev.slice(0, i + 1).map((e) => [e.x, e.h] as [number, number]),
      [x, h],
    ],
    mirrorHalf: MIRROR_WIDTH / 2 / lorentzFactor({ beta: movingInFrame }),
  };
}

export interface Positions {
  train: ClockView;
  platform: ClockView;
  /** Train car ends on screen, m. */
  car: readonly [number, number];
  /** Platform ends and posts on screen, m. */
  platformEnds: readonly [number, number];
  posts: number[];
}

/**
 * Everything drawn at animation time `tau` in `frame` (0 platform, 1 train). In each frame the
 * clock at rest has its photon going straight up and down; the moving one zigzags and its
 * mirrors and car are contracted along the motion.
 */
export function positions(p: Params, frame: number, tau: number): Positions {
  const t = physicalTime(tau);
  const moving = (restInFrame: boolean) => (restInFrame ? 0 : p.tv);
  const train = clockView(p, frame, p.tv, t, moving(frame === 1));
  const platform = clockView(p, frame, 0, t, moving(frame === 0));
  const carHalf = CAR_LENGTH / 2 / lorentzFactor({ beta: moving(frame === 1) });
  const rest = (x: number): number => {
    if (frame === 0 || p.tv === 0) return toFrame(p, frame, x, t)[0];
    // A platform point x seen at train time t: solve through the Lorentz transformation.
    const span: [number, number] = [-1e-5, 1e-5];
    const [, t0] = lorentzEvent(START, 0, { beta: p.tv });
    const xp = positionInFrame(() => x, t0 + t, p.tv, span);
    return xp - lorentzEvent(START, 0, { beta: p.tv })[0] + anchor(p, frame);
  };
  return {
    train,
    platform,
    car: [train.x - carHalf, train.x + carHalf],
    platformEnds: [rest(PLATFORM[0]), rest(PLATFORM[1])],
    posts: POSTS.map(rest),
  };
}

/**
 * The right triangle on the train clock's first crossing, platform frame: from the start (x0)
 * to the top mirror (x1, d). Legs c·t₀ = d (vertical) and v·t (horizontal), hypotenuse c·t.
 */
export function triangle(p: Params): { x0: number; x1: number; h: number } {
  const [a, b] = bounces(p, 0, p.tv, 0) as [Bounce, Bounce];
  return { x0: a.x, x1: b.x, h: b.h };
}
