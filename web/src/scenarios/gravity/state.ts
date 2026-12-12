/** Gravity Clocks state and its URL codec (P-4). Invalid fields fall back per field to defaults. */
import { isValidDays } from "./gps";
import { isPlaceId, type PlaceId } from "./presets";
import { BH_DISTANCE, DURATION, inRange } from "./scale";
import { SECONDS_PER_DAY } from "../../physics";

export interface GravityState {
  place: PlaceId;
  /** Black-hole distance r / r_s, 1.01–100 (used when place is the black hole). */
  bhDistance: number;
  /** How long you stay, by your own clock, s (1 hour to 10 years). */
  duration: number;
  /** Compare an orbit clock with a clock at sea level, split into gravity and speed (ISS, GPS). */
  combined: boolean;
  /** GPS story panel (GPS orbit only): open, days since the clocks were set, correction switched off. */
  gps: { open: boolean; days: number; correctionOff: boolean };
}

export const STATE_VERSION = "1";

export const DEFAULT_STATE: GravityState = Object.freeze({
  place: "neutron-star",
  bhDistance: 2,
  duration: SECONDS_PER_DAY,
  combined: false,
  gps: Object.freeze({ open: false, days: 1, correctionOff: false }),
}) as GravityState;

const finite = (s: string | null): number | undefined => {
  if (s === null || s.trim() === "") return undefined;
  const n = Number(s);
  return Number.isFinite(n) ? n : undefined;
};

export function encodeState(s: GravityState): URLSearchParams {
  const q = new URLSearchParams({ v: STATE_VERSION, p: s.place });
  if (s.place === "black-hole") q.set("bd", String(s.bhDistance));
  q.set("t", String(s.duration));
  if (s.combined) q.set("cm", "1");
  if (s.gps.open) {
    q.set("gps", "1");
    q.set("gd", String(s.gps.days));
    if (s.gps.correctionOff) q.set("off", "1");
  }
  return q;
}

export function decodeState(q: URLSearchParams): GravityState {
  if (q.get("v") !== STATE_VERSION) return DEFAULT_STATE;
  const p = q.get("p");
  const bd = finite(q.get("bd"));
  const t = finite(q.get("t"));
  const gd = finite(q.get("gd"));
  const gpsOpen = q.get("gps") === "1";
  return {
    // A GPS story link opens on the GPS orbit whatever `p` says.
    place: gpsOpen ? "gps" : isPlaceId(p) ? p : DEFAULT_STATE.place,
    bhDistance: bd !== undefined && inRange(bd, BH_DISTANCE) ? bd : DEFAULT_STATE.bhDistance,
    duration: t !== undefined && inRange(t, DURATION) ? t : DEFAULT_STATE.duration,
    combined: q.get("cm") === "1",
    gps: {
      open: gpsOpen,
      days: gd !== undefined && isValidDays(gd) ? gd : DEFAULT_STATE.gps.days,
      correctionOff: gpsOpen && q.get("off") === "1",
    },
  };
}
