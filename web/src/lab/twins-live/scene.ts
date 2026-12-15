/**
 * Lab module 4, Twin paradox live (docs/didactic-lab-spec.md): pure scene logic. One twin stays
 * on Earth; the other flies to a star `d` light-years away at `sv` (fraction of c), turns around
 * at once and comes back. Every number comes from web/physics (P-3).
 *
 * Units: years and light-years, so light moves at 45°. Events are written once, in Earth's
 * frame; a view from a frame moving at `b` (signed: + = toward the star) Lorentz-transforms
 * them. There are three frames: Earth (b = 0), the ship going out (+v) and the ship coming back
 * (−v). The traveler uses two of them, which is where the symmetry breaks.
 *
 * The animation follows the traveler: each instant is one event of the trip, the same in every
 * frame, and a view draws what has happened up to that event's time in its own frame.
 */
import { scaleLinear } from "d3-scale";
import {
  addVelocities,
  dopplerFactor,
  JULIAN_YEAR,
  LIGHT_YEAR,
  lorentzEvent,
  simultaneityOffset,
  tripTimes,
} from "../../physics";
import type { ParamSpec } from "../engine/codec";

export type Params = { d: number; sv: number };

export const SPECS: Record<keyof Params, ParamSpec> = {
  /** Distance to the star, light-years. */
  d: { min: 2, max: 6, def: 4 },
  /** Ship speed, fraction of c (not `v`: that URL key is the link version). */
  sv: { min: 0.5, max: 0.95, def: 0.8 },
};
export const DISTANCE_STOPS = [2, 4, 6] as const;
export const SPEED_STOPS = [
  { id: "50", beta: 0.5 },
  { id: "80", beta: 0.8 },
  { id: "95", beta: 0.95 },
] as const;

/** Frames: 0 = Earth, 1 = the ship on the way out, 2 = the ship on the way back. */
export const FRAMES = 3;
export const frameBeta = (p: Params, frame: number): number =>
  frame === 1 ? p.sv : frame === 2 ? -p.sv : 0;

/** The prediction: "Who is younger, and why isn't it symmetric?" (the trip of the defaults). */
export const PREDICTION = {
  trip: { d: SPECS.d.def, sv: SPECS.sv.def },
  options: ["earth", "traveler", "same"],
  correct: 1,
} as const;

/** Guards counts against rounding (0.2 × 5 = 0.9999999999999998), years. */
const EPS = 1e-9;
const countYears = (years: number): number => Math.floor(years + EPS);

/** [distance from Earth toward the star (light-years), Earth time (years)]. */
export type Event = readonly [x: number, t: number];

/** An Earth-frame event in the frame moving at `b` (signed), origin at the departure. */
export function toFrame([x, t]: Event, b: number): Event {
  const [x1, t1] = lorentzEvent(
    Math.sign(b || 1) * x * LIGHT_YEAR,
    t * JULIAN_YEAR,
    {
      beta: Math.abs(b),
    },
  );
  return [(Math.sign(b || 1) * x1) / LIGHT_YEAR, t1 / JULIAN_YEAR];
}

/** The trip's numbers, in years. */
export function readings({ d, sv }: Params) {
  const speed = { beta: sv };
  const trip = tripTimes(d * LIGHT_YEAR, speed, { roundTrip: true });
  const earth = trip.earth / JULIAN_YEAR;
  const swing = simultaneityOffset(d * LIGHT_YEAR, speed) / JULIAN_YEAR;
  return {
    gamma: trip.gamma,
    earth,
    traveler: trip.traveler / JULIAN_YEAR,
    difference: trip.difference / JULIAN_YEAR,
    /** Earth time of the turnaround, on Earth's clocks. */
    turn: earth / 2,
    /** The traveler's "now" on Earth just before and just after the turnaround. */
    nowBefore: earth / 2 - swing,
    nowAfter: earth / 2 + swing,
    swing,
    /** Years between received yearly signals on the way out; signals per year on the way back. */
    everyOut: 1 / dopplerFactor(Math.PI, speed),
    perYearBack: dopplerFactor(0, speed),
    /** Earth time at which the light of the turnaround reaches Earth. */
    turnSeen: earth / 2 + d,
    /** Speed of the returning ship seen from the outbound frame (and the other way round). */
    chase: addVelocities(sv, sv),
  };
}

/** The traveler's event after `proper` years on board. */
function travelerAt(p: Params, proper: number): Event {
  const r = readings(p);
  const t = (proper / r.traveler) * r.earth;
  return [p.sv * Math.min(t, r.earth - t), t];
}

// --- birthdays and yearly signals ------------------------------------------------------------

export interface Signal {
  from: Event;
  to: Event;
}

/** Everything fixed about a trip, in Earth's frame. */
export function trip(p: Params) {
  const r = readings(p);
  const years = (n: number) =>
    Array.from({ length: countYears(n) }, (_, i) => i + 1);
  const earthBirthdays = years(r.earth).map((k): Event => [0, k]);
  const travelerBirthdays = years(r.traveler).map((k) => travelerAt(p, k));
  return {
    departure: [0, 0] as Event,
    turn: [p.d, r.turn] as Event,
    reunion: [0, r.earth] as Event,
    earthBirthdays,
    travelerBirthdays,
    /** Light from Earth meets the ship going out (x = vt) or, if later, coming back. */
    fromEarth: earthBirthdays.map((from): Signal => {
      const out = from[1] / (1 - p.sv);
      const t =
        out <= r.turn + EPS ? out : (p.sv * r.earth + from[1]) / (1 + p.sv);
      return { from, to: [t - from[1], t] };
    }),
    fromTraveler: travelerBirthdays.map((from): Signal => ({
      from,
      to: [0, from[1] + from[0]],
    })),
  };
}

/** How many of Earth's yearly signals reach the traveler on each leg. */
export function signalsReceived(p: Params) {
  const { fromEarth, turn } = trip(p);
  const out = fromEarth.filter((s) => s.to[1] <= turn[1] + EPS).length;
  return { out, back: fromEarth.length - out };
}

// --- animation -------------------------------------------------------------------------------

/** Seconds: the way out, the turnaround (instant for the twins, slowed down here), the way back. */
const LEG = 5;
const TURN = 2;
export const DURATION = 2 * LEG + TURN;
/** Moments worth jumping to. */
export const MOMENTS = [
  { id: "before", t: LEG },
  { id: "after", t: LEG + TURN },
  { id: "reunion", t: DURATION },
] as const;

/**
 * The traveler at animation time `tau`: the event, the proper time on board, and the speed whose
 * "now" they use. During the turnaround the event stands still and the speed goes from +v to −v.
 */
export function moment(p: Params, tau: number) {
  const half = readings(p).traveler / 2;
  const q = Math.min(Math.max((tau - LEG) / TURN, 0), 1);
  const proper =
    tau <= LEG
      ? (tau / LEG) * half
      : half + (Math.max(tau - LEG - TURN, 0) / LEG) * half;
  return {
    event: travelerAt(p, proper),
    proper,
    beta: p.sv * (1 - 2 * q),
    turned: q,
  };
}

/** Earth's clock that is simultaneous with `event` in the frame moving at `b`: t − b·x. */
const nowOnEarth = ([x, t]: Event, b: number): number => t - b * x;

/** The event of the segment from → to (or its extension) at frame time `now`. */
function at(from: Event, to: Event, now: number, b: number): Event {
  const a = toFrame(from, b)[1];
  const z = toFrame(to, b)[1];
  const s = z === a ? 1 : (now - a) / (z - a);
  return [from[0] + s * (to[0] - from[0]), from[1] + s * (to[1] - from[1])];
}

/** The picture at animation time `tau` from the frame moving at `b`. Events in Earth's frame. */
export function scene(p: Params, tau: number, b: number) {
  const g = trip(p);
  const m = moment(p, tau);
  const now = toFrame(m.event, b)[1];
  const earthNow = nowOnEarth(m.event, b);
  const done = (e: Event) => toFrame(e, b)[1] <= now + EPS;
  const travel = (list: readonly Signal[]) =>
    list
      .filter((s) => done(s.from))
      .map((s) => ({
        from: s.from,
        head: done(s.to) ? s.to : at(s.from, s.to, now, b),
        received: done(s.to),
      }));
  return {
    /** Frame time, years. */
    now,
    ship: m.event,
    heading: m.beta >= 0 ? 1 : -1,
    earth: [0, earthNow] as Event,
    star: at([p.d, 0], [p.d, 1], now, b),
    travelerLine:
      m.turned > 0 ? [g.departure, g.turn, m.event] : [g.departure, m.event],
    earthBirthdays: g.earthBirthdays.filter(done),
    travelerBirthdays: g.travelerBirthdays.filter(
      (e) => e[1] <= m.event[1] + EPS,
    ),
    fromEarth: travel(g.fromEarth),
    fromTraveler: travel(g.fromTraveler),
    /** Where the traveler's own line of "now" meets Earth, whatever the view. */
    travelerNow: [0, nowOnEarth(m.event, m.beta)] as Event,
    /** 0 before the turnaround, 1 after it. */
    turned: m.turned,
  };
}
export type Scene = ReturnType<typeof scene>;

// --- layout ----------------------------------------------------------------------------------

/** SVG box, px: the trip above, the diagram below, sharing the horizontal axis. */
export const VIEW = { width: 320, height: 410 } as const;
export const TRACK_Y = 36;
export const PLOT = { x: 6, y: 72, w: 308, h: 316 } as const;
const PAD = { x: 24, y: 10 } as const;

/**
 * Event → pixels for the frame moving at `b`. One scale for both axes (light at 45°), chosen so
 * that the twins' lines, and Earth and the star above them, fit for the whole trip.
 */
export function projection(p: Params, b: number) {
  const g = trip(p);
  const end = toFrame(g.reunion, b);
  const star: Event = [p.d, 0];
  const starEnds = [0, end[1]].map(
    (t) => toFrame(at(star, [p.d, 1], t, b), b)[0],
  );
  const xs = [0, end[0], toFrame(g.turn, b)[0], ...starEnds];
  const lo = Math.min(...xs);
  const hi = Math.max(...xs);
  const k = Math.min(
    (PLOT.w - 2 * PAD.x) / (hi - lo),
    (PLOT.h - 2 * PAD.y) / end[1],
  );
  const cx = PLOT.x + PLOT.w / 2;
  const bottom = PLOT.y + PLOT.h - PAD.y;
  const x = scaleLinear()
    .domain([(lo + hi) / 2, (lo + hi) / 2 + 1])
    .range([cx, cx + k]);
  const y = scaleLinear()
    .domain([0, 1])
    .range([bottom, bottom - k]);
  return (e: Event): [number, number] => {
    const [x1, t1] = toFrame(e, b);
    return [x(x1), y(t1)];
  };
}
