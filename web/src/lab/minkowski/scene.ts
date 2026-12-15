/**
 * Lab module 5, Interactive Minkowski diagram (docs/didactic-lab-spec.md): pure scene logic. The
 * user places events on "your" diagram; a second observer passes at `ob` (signed fraction of c,
 * + = to the right). Every number comes from web/physics (P-3).
 *
 * Events are written once, in your frame, in units where light moves at 45° (years and
 * light-years, or microseconds and light-microseconds). The other observer's coordinates are
 * their Lorentz transformation; both observers share the origin event.
 *
 * The animation sweeps one clock reading `tau` for both observers: each one's line of "now"
 * rises through the diagram and events happen in that observer's own order.
 */
import { scaleLinear } from "d3-scale";
import {
  intervalClass,
  JULIAN_YEAR,
  LIGHT_YEAR,
  lorentzEvent,
  lorentzFactor,
  orderCanFlip,
  spacetimeInterval,
} from "../../physics";
import type { ParamSpec } from "../engine/codec";
import {
  events as strikeEvents,
  PREDICTION as STRIKES,
  SPECS as STRIKE_SPECS,
} from "../simultaneity/scene";
import {
  readings as tripReadings,
  SPECS as TRIP_SPECS,
} from "../twins-live/scene";

/** [distance to the right, time] in your frame, in the diagram's units. */
export type Event = readonly [x: number, t: number];

export const MAX_EVENTS = 5;
export const SLOTS = [1, 2, 3, 4, 5] as const;
export type Slot = (typeof SLOTS)[number];
export const eventName = (slot: number): string =>
  String.fromCharCode(64 + slot);

/**
 * The engine's URL keys are v, s, a, f, r and t: no param may use them. `n` events in slots 1…n;
 * `ob` the observer's speed; `set` the kind of diagram (SETS); `sel` the event whose light cone is
 * drawn (0 = none); `hy` the hyperbolas (0/1).
 */
export type Params = {
  n: number;
  ob: number;
  set: number;
  sel: number;
  hy: number;
} & Record<`${"x" | "t"}${Slot}`, number>;

export const MAX_BETA = 0.9;
/** The prediction's pair: B is 3 light-years away, 1 year after A; at 0.6c it is at year −1. */
export const PAIR: readonly [Event, Event] = [
  [0, 0],
  [3, 1],
];
/** Where the events of the sandbox appear, in slot order. */
const PLACES: readonly Event[] = [...PAIR, [-1, 3], [2, 4], [-3, -2]];
const EDGE = 20;
const coordinate = (def: number): ParamSpec => ({ min: -EDGE, max: EDGE, def });

export const SPECS: Record<keyof Params, ParamSpec> = {
  n: { min: 0, max: MAX_EVENTS, def: PAIR.length },
  ob: { min: -MAX_BETA, max: MAX_BETA, def: 0.6 },
  set: { min: 0, max: 2, def: 0 },
  sel: { min: 0, max: MAX_EVENTS, def: 1 },
  hy: { min: 0, max: 1, def: 0 },
  ...(Object.fromEntries(
    SLOTS.flatMap((i) => {
      const [x, t] = PLACES[i - 1] as Event;
      return [
        [`x${i}`, coordinate(x)],
        [`t${i}`, coordinate(t)],
      ];
    }),
  ) as Record<`${"x" | "t"}${Slot}`, ParamSpec>),
};
export const DEFAULTS = Object.fromEntries(
  Object.entries(SPECS).map(([k, s]) => [k, s.def]),
) as Params;

/** Frames: 0 = you, 1 = the other observer. */
export const FRAMES = 2;

/** "Can some observer see B before A?" — yes, one who moves fast enough (slower than light). */
export const PREDICTION = {
  params: DEFAULTS,
  options: ["yes", "no", "faster"],
  correct: 0,
} as const;

// --- kinds of diagram ------------------------------------------------------------------------

export interface DiagramSet {
  id: "free" | "strikes" | "trip";
  unit: "year" | "microsecond";
  /** Centre and half-size of your view. */
  center: Event;
  half: number;
  /** One tick of a clock (and of a ruler). */
  tick: number;
  /** Events snap to multiples of this. */
  snap: number;
}
export const SETS: readonly [DiagramSet, DiagramSet, DiagramSet] = [
  { id: "free", unit: "year", center: [0, 0], half: 5, tick: 1, snap: 0.1 },
  {
    id: "strikes",
    unit: "microsecond",
    center: [0, 0],
    half: 1.5,
    tick: 0.5,
    snap: 0.01,
  },
  { id: "trip", unit: "year", center: [2, 5], half: 6, tick: 1, snap: 0.1 },
];
const whole = (x: number, max: number): number =>
  Math.min(Math.max(Math.round(x), 0), max);
export const diagramSet = (p: Params): DiagramSet =>
  SETS[whole(p.set, SETS.length - 1)] as DiagramSet;

const clean = (x: number): number => Number(x.toPrecision(9)) + 0;

/** Keeps an event inside your view and on the snap grid. */
export function place(set: DiagramSet, [x, t]: Event): Event {
  const fit = (v: number, c: number) => {
    const inside = Math.min(Math.max(v, c - set.half), c + set.half);
    return clean(Math.round(inside / set.snap) * set.snap);
  };
  return [fit(x, set.center[0]), fit(t, set.center[1])];
}

/** The diagram's events in your frame, in slot order (a hand-edited link cannot leave the view). */
export function events(p: Params): Event[] {
  const { center, half } = diagramSet(p);
  const fit = (v: number, c: number) =>
    Math.min(Math.max(v, c - half), c + half);
  return SLOTS.slice(0, whole(p.n, MAX_EVENTS)).map((i) => [
    fit(p[`x${i}`], center[0]),
    fit(p[`t${i}`], center[1]),
  ]);
}

/** The same params with these events; unused slots go back to their defaults (short links). */
export function withEvents(p: Params, list: readonly Event[]): Params {
  const next = { ...p, n: Math.min(list.length, MAX_EVENTS) };
  for (const i of SLOTS) {
    const [x, t] = list[i - 1] ?? (PLACES[i - 1] as Event);
    next[`x${i}`] = x;
    next[`t${i}`] = t;
  }
  return next;
}

export function moveEvent(p: Params, slot: number, to: Event): Params {
  const list = events(p);
  if (!list[slot - 1]) return p;
  list[slot - 1] = place(diagramSet(p), to);
  return withEvents(p, list);
}

/** Adds an event (at its slot's usual place unless told where) and selects it. */
export function addEvent(p: Params, at?: Event): Params {
  const list = events(p);
  if (list.length >= MAX_EVENTS) return p;
  const set = diagramSet(p);
  const [x, t] = PLACES[list.length] as Event;
  const scale = set.half / SETS[0].half;
  const where = at ?? [set.center[0] + x * scale, set.center[1] + t * scale];
  return {
    ...withEvents(p, [...list, place(set, where)]),
    sel: list.length + 1,
  };
}

/** Removes an event; later ones move up a letter and the selection follows its event. */
export function removeEvent(p: Params, slot: number): Params {
  const list = events(p).filter((_, i) => i !== slot - 1);
  const sel = p.sel === slot ? 0 : p.sel > slot ? p.sel - 1 : p.sel;
  return { ...withEvents(p, list), sel };
}

export const selected = (p: Params): number => {
  const sel = whole(p.sel, MAX_EVENTS);
  return sel <= events(p).length ? sel : 0;
};

// --- presets ---------------------------------------------------------------------------------

const MICRO = 1e-6;
/** Module 3's strikes (platform frame) in light-microseconds and microseconds. */
const strikes = strikeEvents({
  tv: STRIKES.trainBeta,
  len: STRIKE_SPECS.len.def,
});
const inMicros = ([x, t]: readonly [number, number]): Event => [
  clean(((x / LIGHT_YEAR) * JULIAN_YEAR) / MICRO),
  clean(t / MICRO),
];
/** Module 4's trip: departure, turnaround, reunion. */
const trip = tripReadings({ d: TRIP_SPECS.d.def, sv: TRIP_SPECS.sv.def });

export const PRESETS: readonly {
  id: "swap" | "cause" | "strikes" | "trip";
  params: Params;
}[] = [
  { id: "swap", params: DEFAULTS },
  {
    id: "cause",
    params: withEvents(DEFAULTS, [PAIR[0], [1, 3]]),
  },
  {
    id: "strikes",
    params: {
      ...withEvents(DEFAULTS, [
        inMicros(strikes.strikeBack),
        inMicros(strikes.strikeFront),
      ]),
      set: 1,
      ob: STRIKES.trainBeta,
    },
  },
  {
    id: "trip",
    params: {
      ...withEvents(DEFAULTS, [
        [0, 0],
        [TRIP_SPECS.d.def, clean(trip.turn)],
        [0, clean(trip.earth)],
      ]),
      set: 2,
      ob: TRIP_SPECS.sv.def,
    },
  },
];
/** The preset these params are exactly, if any (whatever the overlays and the speed). */
export const presetOf = (p: Params): string | undefined =>
  PRESETS.find(
    ({ params }) =>
      params.set === p.set &&
      params.n === p.n &&
      SLOTS.slice(0, p.n).every(
        (i) => params[`x${i}`] === p[`x${i}`] && params[`t${i}`] === p[`t${i}`],
      ),
  )?.id;

// --- physics ---------------------------------------------------------------------------------

/** Guards comparisons against rounding, in diagram units. */
const EPS = 1e-9;

/**
 * An event of your frame in the frame moving at `b` (signed), origin shared. The diagram's units
 * have c = 1 whatever they are called, so they are passed on as years and light-years.
 */
export function toFrame([x, t]: Event, b: number): Event {
  const side = b < 0 ? -1 : 1;
  const [x1, t1] = lorentzEvent(side * x * LIGHT_YEAR, t * JULIAN_YEAR, {
    beta: Math.abs(b),
  });
  return [(side * x1) / LIGHT_YEAR, t1 / JULIAN_YEAR];
}
/** Back to your frame. */
export const fromFrame = (e: Event, b: number): Event => toFrame(e, -b);

/** Rounds away float noise so −0.9999999999 and −1 read (and sort) the same. */
const tidy = (x: number): number => Math.round(x / EPS) * EPS + 0;
export const observed = (e: Event, b: number): Event => {
  const [x, t] = toFrame(e, b);
  return [tidy(x), tidy(t)];
};

export interface Relation {
  /** Where the other event is, seen from the first. */
  kind: "future" | "past" | "elsewhere" | "light" | "same";
  /** Whether some observer sees them in the opposite order. */
  canSwap: boolean;
  /** Inside the cone: time on a clock that goes from one to the other. */
  proper: number;
  /** Outside: the observer speed (signed) at which both happen at once; beyond it, they swap. */
  together: number;
}

/** The second event seen from the first one's light cone. */
export function relation(from: Event, to: Event): Relation {
  const dx = tidy(to[0] - from[0]);
  const dt = tidy(to[1] - from[1]);
  const [mx, st] = [dx * LIGHT_YEAR, dt * JULIAN_YEAR];
  const cls =
    Math.abs(Math.abs(dx) - Math.abs(dt)) < EPS
      ? "lightlike"
      : intervalClass(mx, st);
  const base = { canSwap: false, proper: 0, together: 0 };
  if (cls === "spacelike")
    return {
      ...base,
      kind: "elsewhere",
      canSwap: orderCanFlip(mx, st),
      together: dt / dx,
    };
  if (cls === "lightlike")
    return { ...base, kind: dx === 0 && dt === 0 ? "same" : "light" };
  return {
    ...base,
    kind: dt > 0 ? "future" : "past",
    proper: Math.sqrt(spacetimeInterval(mx, st)) / LIGHT_YEAR,
  };
}

/** Invariant interval Δt² − Δx² between two events, in diagram units squared. */
export const interval = (from: Event, to: Event): number =>
  tidy(
    spacetimeInterval(
      (to[0] - from[0]) * LIGHT_YEAR,
      (to[1] - from[1]) * JULIAN_YEAR,
    ) /
      LIGHT_YEAR ** 2,
  );

/** Event slots in the order the frame moving at `b` sees them; simultaneous ones share a group. */
export function order(list: readonly Event[], b: number): number[][] {
  const times = list
    .map((e, i) => ({ slot: i + 1, t: observed(e, b)[1] }))
    .sort((p, q) => p.t - q.t || p.slot - q.slot);
  const groups: number[][] = [];
  let last = NaN;
  for (const { slot, t } of times) {
    // Strikes and trips carry rounded coordinates, so "at once" allows for that.
    if (Math.abs(t - last) < 1e-7) groups.at(-1)?.push(slot);
    else groups.push([slot]);
    last = t;
  }
  return groups;
}

export function readings(p: Params) {
  const list = events(p);
  return {
    events: list,
    other: list.map((e) => observed(e, p.ob)),
    gamma: lorentzFactor({ beta: Math.abs(p.ob) }),
    yourOrder: order(list, 0),
    theirOrder: order(list, p.ob),
  };
}

/** Ages of module 4's twins between events A and C (null unless all three legs are possible). */
export function ages(p: Params): { earth: number; traveler: number } | null {
  const [a, b, c] = events(p);
  if (diagramSet(p).id !== "trip" || !a || !b || !c) return null;
  const legs = [relation(a, c), relation(a, b), relation(b, c)];
  if (legs.some((l) => l.kind !== "future")) return null;
  const [home, out, back] = legs as [Relation, Relation, Relation];
  return { earth: home.proper, traveler: out.proper + back.proper };
}

// --- animation -------------------------------------------------------------------------------

export const DURATION = 8;

/** The clock readings the sweep covers: every event, in both observers' times, with a margin. */
export function span(p: Params): [from: number, to: number] {
  const { tick } = diagramSet(p);
  const r = readings(p);
  const times = [0, ...r.events, ...r.other].map((e) =>
    typeof e === "number" ? e : e[1],
  );
  return [Math.min(...times) - tick, Math.max(...times) + tick];
}

/** The picture at animation time `tau`: both clocks read `now`; which events have happened? */
export function scene(p: Params, tau: number) {
  const [from, to] = span(p);
  const now =
    from + (Math.min(Math.max(tau, 0), DURATION) / DURATION) * (to - from);
  const r = readings(p);
  const done = (list: readonly Event[]) => list.map((e) => e[1] <= now + EPS);
  return { now, yours: done(r.events), theirs: done(r.other) };
}

export type Scene = ReturnType<typeof scene>;

// --- geometry --------------------------------------------------------------------------------

/** SVG box, px. */
export const VIEW = { width: 320, height: 340 } as const;
export const PLOT = { x: 6, y: 6, w: 308, h: 308 } as const;
/** Room kept around the events when the other observer's view zooms out, as a factor. */
const ROOM = 1.15;

export interface Projection {
  /** Speed of the frame drawn upright (0 = you; `ob` = the other observer). */
  b: number;
  /** Your-frame event → pixels. */
  px: (e: Event) => [number, number];
  /** Pixels → your-frame event. */
  at: (x: number, y: number) => Event;
  /** Units from the centre to the edge. */
  half: number;
  center: Event;
}

/**
 * The view, `q` = 0 yours … 1 the other observer's (in between while the switch animates: the
 * boost itself is blended, so every picture is a real frame). Both axes share one scale. Your
 * view is fixed; the other's zooms out until every event fits.
 */
export function projection(p: Params, q: number): Projection {
  const b = q * p.ob;
  const set = diagramSet(p);
  const seen: Event[] = [[0, 0], ...events(p).map((e) => toFrame(e, b))];
  const centred = set.center[0] === 0 && set.center[1] === 0;
  const mid = (k: 0 | 1) => {
    const v = seen.map((e) => e[k]);
    return (Math.min(...v) + Math.max(...v)) / 2;
  };
  const box: Event = centred ? [0, 0] : [mid(0), mid(1)];
  const reach = Math.max(
    ...seen.flatMap((e) => [Math.abs(e[0] - box[0]), Math.abs(e[1] - box[1])]),
  );
  const mix = (from: number, to: number) => from + q * (to - from);
  const center: Event = [
    mix(set.center[0], box[0]),
    mix(set.center[1], box[1]),
  ];
  const half = mix(set.half, Math.max(set.half, reach * ROOM));
  const x = scaleLinear()
    .domain([center[0] - half, center[0] + half])
    .range([PLOT.x, PLOT.x + PLOT.w]);
  const y = scaleLinear()
    .domain([center[1] - half, center[1] + half])
    .range([PLOT.y + PLOT.h, PLOT.y]);
  return {
    b,
    half,
    center,
    px: (e) => {
      const [x1, t1] = toFrame(e, b);
      return [x(x1), y(t1)];
    },
    at: (sx, sy) => fromFrame([x.invert(sx), y.invert(sy)], b),
  };
}

/** Far enough along any line to leave the view (the plot clips the rest). */
const reachOf = (v: Projection): number =>
  4 * (v.half + Math.max(Math.abs(v.center[0]), Math.abs(v.center[1])));

/** A segment of the frame moving at `b`, as your-frame events. */
const segment = (b: number, from: Event, to: Event): [Event, Event] => [
  fromFrame(from, b),
  fromFrame(to, b),
];

/** The time and distance axes of the frame moving at `b`, with a tick per `tick` of its units. */
export function axes(v: Projection, b: number, tick: number) {
  // Long enough in the drawn frame even when this frame is tilted hard against it.
  const far =
    reachOf(v) * lorentzFactor({ beta: Math.abs(b - v.b) / (1 - b * v.b) });
  const n = Math.min(Math.ceil(far / tick), 60);
  const steps = Array.from(
    { length: 2 * n + 1 },
    (_, i) => (i - n) * tick,
  ).filter((k) => k !== 0);
  return {
    time: segment(b, [0, -far], [0, far]),
    space: segment(b, [-far, 0], [far, 0]),
    timeTicks: steps.map((k) => fromFrame([0, k], b)),
    spaceTicks: steps.map((k) => fromFrame([k, 0], b)),
  };
}

/** The line of "now" of the frame moving at `b` when its clocks read `now`. */
export function nowLine(v: Projection, b: number, now: number): [Event, Event] {
  const far =
    reachOf(v) * lorentzFactor({ beta: Math.abs(b - v.b) / (1 - b * v.b) });
  return segment(b, [-far, now], [far, now]);
}

/** Light cone of `e`: triangles (apex first) for its future and past. Light is 45° in any frame. */
export function cone(v: Projection, e: Event) {
  const far = reachOf(v);
  const [x, t] = toFrame(e, v.b);
  const at = (dx: number, dt: number) => fromFrame([x + dx, t + dt], v.b);
  return {
    future: [e, at(-far, far), at(far, far)],
    past: [e, at(-far, -far), at(far, -far)],
  } as const;
}

/**
 * Hyperbolas of constant proper time around the origin: every event `k` ticks after it, for some
 * clock that passed through it. They are the same curves for every observer, so they can be
 * written in whichever frame is drawn.
 */
export function hyperbolas(v: Projection, tick: number): Event[][] {
  const SAMPLES = 48;
  const right = v.center[0] + v.half;
  const left = v.center[0] - v.half;
  const top = v.center[1] + v.half;
  // Keep at most six curves when the view zooms out.
  const step = tick * Math.max(1, Math.ceil(top / tick / 6));
  const count = Math.max(0, Math.floor(top / step));
  return Array.from({ length: count }, (_, i) => (i + 1) * step).map((k) =>
    Array.from({ length: SAMPLES + 1 }, (_, j): Event => {
      const x = left + ((right - left) * j) / SAMPLES;
      return fromFrame([x, Math.hypot(k, x)], v.b);
    }),
  );
}
