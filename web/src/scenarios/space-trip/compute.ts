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

/** Everything but the visual tab (`see`), so tour scenarios compute too. */
export function computeTrip(s: Omit<ScenarioState, "see" | "look">): TripResult {
  const distanceM = destinationMeters(s.destination);
  const speed = { gap: s.gap };
  const t = tripTimes(distanceM, speed, { roundTrip: s.roundTrip });
  const ages = s.roundTrip
    ? twinAges(distanceM, speed, { travelerAge: s.ages.traveler, stayAtHomeAge: s.ages.twin })
    : undefined;
  // Round trips count birthdays from the whole-year ages shown beside it, so "You are 21, your
  // twin is 28" always comes with 7 skipped birthdays (review 4.0 M-1); one way uses the difference.
  const count = ages
    ? Math.floor(ages.stayAtHome) - Math.floor(ages.traveler)
    : Math.floor(t.difference / JULIAN_YEAR);
  const comparison: Comparison =
    count >= 1 ? { kind: "birthdays", count } : { kind: "behind", seconds: t.difference };
  const result: TripResult = {
    distanceM,
    earthS: t.earth,
    travelerS: t.traveler,
    differenceS: t.difference,
    gamma: lorentzFactor(speed),
    comparison,
  };
  if (ages) result.ages = { traveler: ages.traveler, twin: ages.stayAtHome };
  return result;
}
