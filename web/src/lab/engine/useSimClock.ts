/**
 * React binding of the simulation clock: one requestAnimationFrame loop while playing.
 * With the system's reduce-motion setting, playing jumps to the end (key frames only); stepping
 * and seeking still work (SPEC lab-engine).
 */
import { useCallback, useEffect, useRef, useState } from "react";
import {
  createClock,
  pause,
  play,
  restart,
  seek,
  setRate,
  type SimClock,
  step,
  tick,
} from "./clock";

export function prefersReducedMotion(): boolean {
  return (
    typeof matchMedia === "function" &&
    matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export interface ClockControls {
  clock: SimClock;
  reduced: boolean;
  play: () => void;
  pause: () => void;
  toggle: () => void;
  step: (dir: 1 | -1) => void;
  restart: () => void;
  seek: (t: number) => void;
  setRate: (r: number) => void;
}

export function useSimClock(
  duration: number,
  init: Partial<Omit<SimClock, "duration">> = {},
): ClockControls {
  const [clock, setClock] = useState(() => createClock(duration, init));
  const [reduced, setReduced] = useState(false);
  const last = useRef<number | null>(null);

  useEffect(() => setReduced(prefersReducedMotion()), []);

  useEffect(() => {
    if (!clock.playing) {
      last.current = null;
      return;
    }
    let id = 0;
    const frame = (now: number) => {
      const dt = last.current === null ? 0 : (now - last.current) / 1000;
      last.current = now;
      setClock((c) => tick(c, dt));
      id = requestAnimationFrame(frame);
    };
    id = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(id);
  }, [clock.playing]);

  const doPlay = useCallback(
    () => setClock((c) => (reduced ? pause(seek(c, c.duration)) : play(c))),
    [reduced],
  );
  return {
    clock,
    reduced,
    play: doPlay,
    pause: () => setClock(pause),
    toggle: () => (clock.playing ? setClock(pause) : doPlay()),
    step: (dir) => setClock((c) => step(c, dir)),
    restart: () => setClock((c) => pause(restart(c))),
    seek: (t) => setClock((c) => seek(c, t)),
    setRate: (r) => setClock((c) => setRate(c, r)),
  };
}
