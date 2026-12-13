/**
 * Spacetime (Minkowski) diagram of the Space Trip, pure model (SPEC effects-spacetime-diagram).
 * Units: seconds of Earth time up, light-seconds of distance right, so light moves at 45° for
 * any trip size. The turnaround is instant (Phase 1). All times come from `tripTimes`, the call
 * the results card uses, so the worldline end points equal the card's numbers.
 */
import { scaleLinear, type ScaleLinear } from "d3-scale";
import { JULIAN_YEAR, SECONDS_PER_DAY, SPEED_OF_LIGHT, tripTimes } from "../../physics";

/** A spacetime event: `x` light-seconds from Earth at Earth time `t` seconds. */
export interface Event {
  x: number;
  t: number;
}

export interface DiagramModel {
  roundTrip: boolean;
  /** Destination distance, light-seconds. */
  distance: number;
  /** Earth time at the end of the trip, s (the card's "On Earth"). */
  earthS: number;
  /** Traveler proper time at the end of the trip, s (the card's "On board"). */
  travelerS: number;
  /** Traveler worldline: departure, turnaround (round trip) and end. */
  traveler: Event[];
  /** Earth worldline: departure and end. */
  earth: [Event, Event];
  /** Proper time between ticks, s; the same on both worldlines. */
  step: number;
  earthTicks: Event[];
  travelerTicks: Event[];
}

/** At most this many ticks on a worldline. */
export const MAX_TICKS = 40;

const YEAR = JULIAN_YEAR;
/** Tick steps below a year: readable clock units. Years then go 1, 5, 10, 50, 100… */
const SHORT_STEPS = [
  1, 5, 10, 30, 60, 300, 600, 1800, 3600, 6 * 3600, SECONDS_PER_DAY, 7 * SECONDS_PER_DAY, 30 * SECONDS_PER_DAY,
];

/** The step ladder, ascending: 1 and 5 × 10ⁿ s below a second, clock units, then 1 and 5 × 10ⁿ years. */
function* ladder(): Generator<number> {
  for (let n = -9; n < 0; n++) for (const k of [1, 5]) yield k * 10 ** n;
  yield* SHORT_STEPS;
  for (let p = 1; ; p *= 10) for (const k of [1, 5]) yield k * p * YEAR;
}

/** Densest step from the ladder that keeps ≤ MAX_TICKS ticks over `duration` seconds. */
export function tickStep(duration: number): number {
  if (!(duration > 0 && Number.isFinite(duration))) return YEAR;
  for (const step of ladder()) if (Math.floor(duration / step) <= MAX_TICKS) return step;
  return YEAR; // unreachable: the ladder is unbounded
}

/** Ticks every `step` of proper time along a worldline lasting `proper` seconds. */
function ticks(proper: number, step: number, at: (fraction: number) => Event): Event[] {
  const n = Math.min(Math.floor(proper / step), MAX_TICKS);
  return Array.from({ length: n }, (_, i) => at(((i + 1) * step) / proper));
}

export function diagramModel(distanceM: number, gap: number, roundTrip: boolean): DiagramModel {
  const t = tripTimes(distanceM, { gap }, { roundTrip });
  const distance = distanceM / SPEED_OF_LIGHT;
  const T = t.earth;
  // Traveler position after a fraction f of the trip (constant speed, instant turnaround).
  const travelerAt = (f: number): Event => ({
    t: f * T,
    x: distance * (roundTrip ? 1 - Math.abs(1 - 2 * f) : f),
  });
  const step = tickStep(T);
  return {
    roundTrip,
    distance,
    earthS: T,
    travelerS: t.traveler,
    traveler: roundTrip
      ? [{ x: 0, t: 0 }, { x: distance, t: T / 2 }, { x: 0, t: T }]
      : [{ x: 0, t: 0 }, { x: distance, t: T }],
    earth: [{ x: 0, t: 0 }, { x: 0, t: T }],
    step,
    earthTicks: ticks(T, step, (f) => ({ x: 0, t: f * T })),
    travelerTicks: ticks(t.traveler, step, travelerAt),
  };
}

/** SVG box of the diagram, px. */
export const VIEW = { width: 320, height: 360, left: 16, right: 16, top: 16, bottom: 36 } as const;
/** Share of the plot width left of Earth, so both sides of the light cone show. */
const EARTH_AT = 0.25;

export interface DiagramLayout {
  x: ScaleLinear<number, number>;
  t: ScaleLinear<number, number>;
  /** Pixels per second (vertical) = pixels per light-second (horizontal). */
  pxPerUnit: number;
}

/**
 * Equal units on both axes (light at 45°): one scale factor fits the whole trip, Earth sits a
 * quarter of the way across, and the domains are cut from the plot box at that factor.
 */
export function diagramLayout(model: DiagramModel): DiagramLayout {
  const plotW = VIEW.width - VIEW.left - VIEW.right;
  const plotH = VIEW.height - VIEW.top - VIEW.bottom;
  const k = Math.min(plotH / model.earthS, ((1 - EARTH_AT) * plotW) / (model.distance * 1.08));
  const x = scaleLinear()
    .domain([-(EARTH_AT * plotW) / k, ((1 - EARTH_AT) * plotW) / k])
    .range([VIEW.left, VIEW.left + plotW]);
  const t = scaleLinear()
    .domain([0, plotH / k])
    .range([VIEW.top + plotH, VIEW.top]);
  return { x, t, pxPerUnit: k };
}

/** Years, for labels and tests. */
export const years = (seconds: number): number => seconds / YEAR;
