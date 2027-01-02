/**
 * Lab module 7, General relativity (SPEC lab-general-relativity): pure scene logic. Light crosses
 * Einstein's elevator, level at first. Floating outside, the light goes straight and the cabin
 * rises with constant acceleration; from inside, the cabin is still and the light drops by as much.
 * At rest on a planet the picture is the same (equivalence principle), so both cabins share one
 * model. Every number comes from web/physics.
 */
import type { ParamSpec } from "../engine/codec";
import type { FlowState } from "../engine/flow";
import {
  elevatorLightDrop,
  gpsDrift,
  lightBending,
  SPEED_OF_LIGHT,
  STANDARD_GRAVITY,
  SUN_MASS,
  SUN_RADIUS,
} from "../../physics";
import { stateForPreset, encodeState as encodeFabric } from "../../scenarios/fabric/state";
import {
  DEFAULT_STATE as GRAVITY,
  encodeState as encodeGravity,
} from "../../scenarios/gravity/state";

export type Params = {
  /** Gravity on the planet = acceleration in space, m/s². */
  ac: number;
  /** Cabins shown: 0 both, 1 on the planet, 2 in space. */
  pl: number;
  /** Extra questions, Sun and GPS: answer chosen (0 none, else option + 1) and whether it was shown. */
  sa: number;
  ss: number;
  ga: number;
  gs: number;
};

export const SPECS: Record<keyof Params, ParamSpec> = {
  ac: { min: 1, max: 20, def: STANDARD_GRAVITY },
  pl: { min: 0, max: 2, def: 0 },
  sa: { min: 0, max: 3, def: 0 },
  ss: { min: 0, max: 1, def: 0 },
  ga: { min: 0, max: 3, def: 0 },
  gs: { min: 0, max: 1, def: 0 },
};
/** Frames: 0 = from inside the cabin, 1 = floating freely outside. */
export const FRAMES = 2;

/** Surface gravity, m/s² (NASA planetary fact sheets; Earth: standard gravity). */
export const STOPS = [
  { id: "moon", g: 1.62 },
  { id: "mars", g: 3.71 },
  { id: "earth", g: STANDARD_GRAVITY },
] as const;
export type World = (typeof STOPS)[number]["id"];
/** The world with this gravity, if it is one of the stops. */
export const worldOf = (ac: number): World | null =>
  STOPS.find((s) => Math.abs(s.g - ac) < 0.01)?.id ?? null;

export const CABINS = ["planet", "space"] as const;
export type Cabin = (typeof CABINS)[number];
export function shownCabins(pl: number): readonly Cabin[] {
  const i = Math.round(pl);
  return i === 1 ? ["planet"] : i === 2 ? ["space"] : CABINS;
}

/** "What does the beam do?" Stays level, bends down (right) or bends up. */
export const PREDICTION = {
  options: ["straight", "down", "up"],
  correct: 1,
} as const;

// --- elevator --------------------------------------------------------------------------------

/** Cabin size and the height where the light enters, m. */
export const WIDTH = 3;
export const HEIGHT = 2.6;
export const ENTRY = 2.4;
/** The drop is drawn this many times larger (the page says so). */
export const ENLARGED = 1e15;
/** Animation seconds for one crossing (10 ns in reality). */
export const DURATION = 4;

export interface Scene {
  /** How far the light is from the left wall, m. */
  light: number;
  /** How far the cabin has risen on the screen, m (drawn size). */
  lift: number;
  /** The light's path so far: distance from the left wall and height above the cabin's first floor, m. */
  path: readonly (readonly [number, number])[];
}

/** Drop after the light has covered `x` metres, drawn size, m. */
const drawnDrop = (x: number, ac: number): number =>
  elevatorLightDrop(x, ac) * ENLARGED;

/**
 * The picture at animation time `t`. `k` is the frame, 0 inside, 1 outside, and runs between them
 * while it switches: the cabin then shows that share of its rise, and the light keeps its distance
 * to the cabin.
 */
export function scene(t: number, p: Params, k: number, samples = 24): Scene {
  const light = (WIDTH * Math.min(Math.max(t, 0), DURATION)) / DURATION;
  return {
    light,
    lift: k * drawnDrop(light, p.ac),
    path: Array.from({ length: samples + 1 }, (_, i) => {
      const x = (light * i) / samples;
      return [x, ENTRY - (1 - k) * drawnDrop(x, p.ac)] as const;
    }),
  };
}

export interface Readings {
  /** Crossing time, s. */
  time: number;
  /** Real drop, m. */
  drop: number;
}
export const readings = (p: Params): Readings => ({
  time: WIDTH / SPEED_OF_LIGHT,
  drop: elevatorLightDrop(WIDTH, p.ac),
});

// --- the Sun and GPS -------------------------------------------------------------------------

/** Light grazing the Sun: the whole bend, and the half that the elevator alone explains, rad. */
export function sunBend(): { full: number; elevator: number } {
  const full = lightBending(SUN_RADIUS, { mass: SUN_MASS });
  return { full, elevator: full / 2 };
}
export const SUN_QUESTION = {
  options: ["same", "twice", "half"],
  correct: 1,
} as const;

/** GPS position error per day without relativity, and the clock drift behind it. */
export function gpsPerDay(): { meters: number; microseconds: number } {
  const d = gpsDrift();
  return { meters: d.positionError, microseconds: d.net };
}
/** Options in m; the nearest to the real 11.5 km is right. */
export const GPS_QUESTION = { options: [10, 1_000, 10_000], correct: 2 } as const;

/** An extra question kept as two numbers in the link ↔ the lab's question flow. */
export function stationFlow(answer: number, shown: number): FlowState {
  const a = Math.round(answer);
  return {
    step: a > 0 && shown >= 0.5 ? "explore" : "predict",
    answer: a > 0 ? a - 1 : null,
  };
}
export const stationParams = (f: FlowState): [answer: number, shown: number] => [
  f.answer === null ? 0 : f.answer + 1,
  f.step === "reveal" || f.step === "explore" ? 1 : 0,
];

/** Where the guide leads, without the locale prefix: page and query. */
export const LINKS = {
  grid: `/spacetime-fabric/?${encodeFabric(stateForPreset("sun"))}`,
  light: `/spacetime-fabric/?${encodeFabric({
    ...stateForPreset("sun"),
    launch: { kind: "light", d: 1, f: 1 },
  })}`,
  orbit: `/spacetime-fabric/?${encodeFabric({
    ...stateForPreset("sun"),
    launch: { kind: "marble", d: 0.6, f: 1 },
  })}`,
  gps: `/gravity-clocks/?${encodeGravity({
    ...GRAVITY,
    place: "gps",
    gps: { open: true, days: 1, correctionOff: true },
  })}`,
} as const;
