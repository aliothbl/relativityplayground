/**
 * Frame switch (SPEC lab-engine): every scene is described in ONE frame (the "ground" frame,
 * e.g. the platform) and the other frame's view comes from the Lorentz transformation of the
 * same events, so the two views never contradict each other. The switch animates by blending
 * the two views.
 */
import { lorentzEvent } from "../../physics";

/** A point of a scene: where it is (m) at ground time t (s). */
export interface ScenePoint {
  x: number;
  t: number;
}

/**
 * Where a worldline x(t) (ground frame) is seen at time `tPrime` of a frame moving at `beta`:
 * solves t' = gamma (t − beta x(t) / c) for t by bisection, then transforms. `worldline` must be
 * slower than light (so t' grows with t). Returns x' (m).
 */
export function positionInFrame(
  worldline: (t: number) => number,
  tPrime: number,
  beta: number,
  span: [number, number],
): number {
  if (beta === 0) return worldline(tPrime);
  const tp = (t: number) => lorentzEvent(worldline(t), t, { beta })[1];
  let [lo, hi] = span;
  // Widen the bracket until it holds tPrime (worldlines are slower than light, tp is monotonic).
  for (let i = 0; i < 60 && tp(lo) > tPrime; i++) lo -= hi - lo;
  for (let i = 0; i < 60 && tp(hi) < tPrime; i++) hi += hi - lo;
  for (let i = 0; i < 80; i++) {
    const mid = 0.5 * (lo + hi);
    if (tp(mid) < tPrime) lo = mid;
    else hi = mid;
  }
  const t = 0.5 * (lo + hi);
  return lorentzEvent(worldline(t), t, { beta })[0];
}

/** Smooth 0→1 easing for the frame-switch animation. */
export const ease = (k: number): number => {
  const c = Math.min(Math.max(k, 0), 1);
  return c * c * (3 - 2 * c);
};

/** Blend two views of the same quantity during the switch (k = 0 → from, 1 → to). */
export const blend = (from: number, to: number, k: number): number =>
  from + (to - from) * ease(k);
