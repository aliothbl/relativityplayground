/** Scenario state and its URL codec (P-4), techspec § Data Models. Invalid fields fall back to defaults. */
import { type DestinationId, isDestinationId } from "./presets";
import { kilometersToMeters, lightYearsToMeters } from "../../physics";
import { GAP_MIN } from "./scale";

export type DistanceUnit = "ly" | "km";
export type Destination =
  | { kind: "preset"; id: DestinationId }
  | { kind: "custom"; value: number; unit: DistanceUnit };

/** Tabs of the "See it" panel (Phase 3 visuals); one value per visual. */
export const SEE_IDS = ["contraction", "colors", "stars", "diagram"] as const;
export type SeeId = (typeof SEE_IDS)[number];
export const isSeeId = (s: string | null): s is SeeId => (SEE_IDS as readonly (string | null)[]).includes(s);

/** Colors tab: which window the traveler looks out of. */
export const LOOK_IDS = ["fwd", "back"] as const;
export type Look = (typeof LOOK_IDS)[number];
export const isLook = (s: string | null): s is Look => (LOOK_IDS as readonly (string | null)[]).includes(s);

export interface ScenarioState {
  destination: Destination;
  /** 1 − β; GAP_MIN ≤ gap ≤ 1 − 1e-9. Never store β (P-7). */
  gap: number;
  roundTrip: boolean;
  /** Starting ages in years; used when roundTrip. */
  ages: { traveler: number; twin: number };
  /** Active tab of the "See it" panel. */
  see: SeeId;
  /** Colors tab: looking forward or back. */
  look: Look;
}

export const STATE_VERSION = "1";
export const DEFAULT_AGE = 20;
export const MAX_AGE = 150;
const GAP_UPPER = 1 - 1e-9;

export const DEFAULT_STATE: ScenarioState = Object.freeze({
  destination: Object.freeze({ kind: "preset", id: "proxima" }) as Destination,
  gap: 0.5,
  roundTrip: false,
  ages: Object.freeze({ traveler: DEFAULT_AGE, twin: DEFAULT_AGE }),
  see: "contraction",
  look: "fwd",
}) as ScenarioState;

const finite = (s: string | null): number | undefined => {
  if (s === null || s.trim() === "") return undefined;
  const n = Number(s);
  return Number.isFinite(n) ? n : undefined;
};

export const isValidGap = (g: number): boolean => Number.isFinite(g) && g >= GAP_MIN && g <= GAP_UPPER;
/** Whole years only, as people state their age (review 3.0 L-5). */
export const isValidAge = (a: number): boolean => Number.isInteger(a) && a >= 0 && a <= MAX_AGE;
/** Largest accepted distance: 1e11 light-years (beyond the observable universe), so every trip stays finite. */
export const MAX_DISTANCE_LY = 1e11;
export const MAX_DISTANCE_M = lightYearsToMeters(MAX_DISTANCE_LY);
export const isValidDistance = (v: number, unit: DistanceUnit): boolean => {
  if (!(Number.isFinite(v) && v > 0)) return false;
  const meters = unit === "ly" ? lightYearsToMeters(v) : kilometersToMeters(v);
  return meters <= MAX_DISTANCE_M;
};

export function encodeState(s: ScenarioState): URLSearchParams {
  const q = new URLSearchParams({ v: STATE_VERSION });
  if (s.destination.kind === "preset") {
    q.set("d", s.destination.id);
  } else {
    q.set("d", "custom");
    q.set("dist", String(s.destination.value));
    q.set("unit", s.destination.unit);
  }
  q.set("g", String(s.gap)); // shortest round-trip form: 1e-6 stays exact
  if (s.roundTrip) {
    q.set("rt", "1");
    q.set("ta", String(s.ages.traveler));
    q.set("wa", String(s.ages.twin));
  }
  q.set("see", s.see);
  q.set("look", s.look);
  return q;
}

function decodeDestination(q: URLSearchParams): Destination {
  const d = q.get("d");
  if (isDestinationId(d)) return { kind: "preset", id: d };
  if (d === "custom") {
    const value = finite(q.get("dist"));
    const unit = q.get("unit");
    if (value !== undefined && (unit === "ly" || unit === "km") && isValidDistance(value, unit)) {
      return { kind: "custom", value, unit };
    }
  }
  return DEFAULT_STATE.destination;
}

export function decodeState(q: URLSearchParams): ScenarioState {
  if (q.get("v") !== STATE_VERSION) return DEFAULT_STATE;
  const gap = finite(q.get("g"));
  const ta = finite(q.get("ta"));
  const wa = finite(q.get("wa"));
  return {
    destination: decodeDestination(q),
    gap: gap !== undefined && isValidGap(gap) ? gap : DEFAULT_STATE.gap,
    roundTrip: q.get("rt") === "1",
    ages: {
      traveler: ta !== undefined && isValidAge(ta) ? ta : DEFAULT_AGE,
      twin: wa !== undefined && isValidAge(wa) ? wa : DEFAULT_AGE,
    },
    see: isSeeId(q.get("see")) ? (q.get("see") as SeeId) : DEFAULT_STATE.see,
    look: isLook(q.get("look")) ? (q.get("look") as Look) : DEFAULT_STATE.look,
  };
}
