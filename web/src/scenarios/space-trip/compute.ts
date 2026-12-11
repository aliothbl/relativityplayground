/** Turns a ScenarioState into display-ready numbers; all physics via web/src/physics (invariant). */
import {
  JULIAN_YEAR,
  kilometersToMeters,
  lightYearsToMeters,
  lorentzFactor,
  tripTimes,
  twinAges,
} from "../../physics";
import { DESTINATION_DISTANCE_M } from "./presets";
import type { Destination, ScenarioState } from "./state";

export type Comparison = { kind: "birthdays"; count: number } | { kind: "behind"; seconds: number };

export interface TripResult {
  distanceM: number;
  earthS: number;
  travelerS: number;
  differenceS: number;
  gamma: number;
  comparison: Comparison;
  /** Ages on arrival home (years), round trips only. */
  ages?: { traveler: number; twin: number };
}

export function destinationMeters(d: Destination): number {
  if (d.kind === "preset") return DESTINATION_DISTANCE_M[d.id];
  return d.unit === "ly" ? lightYearsToMeters(d.value) : kilometersToMeters(d.value);
}

export function computeTrip(s: ScenarioState): TripResult {
  const distanceM = destinationMeters(s.destination);
  const speed = { gap: s.gap };
  const t = tripTimes(distanceM, speed, { roundTrip: s.roundTrip });
  const years = t.difference / JULIAN_YEAR;
  const comparison: Comparison =
    years >= 1 ? { kind: "birthdays", count: Math.floor(years) } : { kind: "behind", seconds: t.difference };
  const result: TripResult = {
    distanceM,
    earthS: t.earth,
    travelerS: t.traveler,
    differenceS: t.difference,
    gamma: lorentzFactor(speed),
    comparison,
  };
  if (s.roundTrip) {
    const a = twinAges(distanceM, speed, { travelerAge: s.ages.traveler, stayAtHomeAge: s.ages.twin });
    result.ages = { traveler: a.traveler, twin: a.stayAtHome };
  }
  return result;
}
