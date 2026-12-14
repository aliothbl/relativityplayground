/**
 * Simulation clock shared by every lab module (SPEC lab-engine). A scene is a pure function of
 * the simulation time `t`, so pausing, slow motion, stepping and rewinding only change `t`.
 * Pure and immutable: every operation returns a new state.
 */

export const RATES = [0.1, 0.25, 0.5, 1, 2] as const;
export type Rate = (typeof RATES)[number];
export const isRate = (r: number): r is Rate =>
  (RATES as readonly number[]).includes(r);

/** One frame step, in simulation seconds (a 60 fps frame at rate 1). */
export const FRAME = 1 / 60;
/** Longest real time folded into one tick: a background tab must not jump the scene. */
export const MAX_TICK = 0.1;

export interface SimClock {
  /** Simulation time, s, within [0, duration]. */
  t: number;
  rate: Rate;
  playing: boolean;
  /** Scene length, s; the clock stops (or loops) at the end. */
  duration: number;
  loop: boolean;
}

export function createClock(
  duration: number,
  opts: Partial<Omit<SimClock, "duration">> = {},
): SimClock {
  if (!(Number.isFinite(duration) && duration > 0))
    throw new RangeError(`duration must be > 0, got ${duration}`);
  const clock: SimClock = {
    t: 0,
    rate: 1,
    playing: false,
    loop: false,
    ...opts,
    duration,
  };
  return { ...clock, t: clamp(clock.t, duration) };
}

const clamp = (t: number, duration: number) =>
  Math.min(Math.max(t, 0), duration);

/** Advance by `realSeconds` of wall time (clamped to MAX_TICK) times the rate, if playing. */
export function tick(c: SimClock, realSeconds: number): SimClock {
  if (!c.playing || !(realSeconds > 0)) return c;
  const t = c.t + Math.min(realSeconds, MAX_TICK) * c.rate;
  if (t < c.duration) return { ...c, t };
  return c.loop
    ? { ...c, t: t % c.duration }
    : { ...c, t: c.duration, playing: false };
}

/** Play from where it is; at the end, play restarts from 0. */
export const play = (c: SimClock): SimClock => ({
  ...c,
  playing: true,
  t: c.t >= c.duration ? 0 : c.t,
});
export const pause = (c: SimClock): SimClock => ({ ...c, playing: false });
export const toggle = (c: SimClock): SimClock =>
  c.playing ? pause(c) : play(c);

/** One frame forward (+1) or back (−1); stepping pauses. */
export const step = (c: SimClock, dir: 1 | -1): SimClock => ({
  ...c,
  playing: false,
  t: clamp(c.t + dir * FRAME, c.duration),
});

export const seek = (c: SimClock, t: number): SimClock => ({
  ...c,
  t: clamp(t, c.duration),
});
export const setRate = (c: SimClock, rate: number): SimClock =>
  isRate(rate) ? { ...c, rate } : c;
export const restart = (c: SimClock): SimClock => ({ ...c, t: 0 });
