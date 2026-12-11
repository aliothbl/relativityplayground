/** Destination presets and labelled speed stops for Space Trip (techspec § Data Models). */
import { ASTRONOMICAL_UNIT, SPEED_OF_LIGHT, kilometersToMeters, lightYearsToMeters } from "../../physics";

export const DESTINATION_IDS = ["moon", "mars", "sun", "proxima", "galactic-center", "andromeda"] as const;
export type DestinationId = (typeof DESTINATION_IDS)[number];

/** Distance from Earth in metres. Mars: average Earth–Mars distance (it varies 55–401 million km). */
export const DESTINATION_DISTANCE_M: Readonly<Record<DestinationId, number>> = {
  moon: kilometersToMeters(384_400),
  mars: kilometersToMeters(225_000_000),
  sun: ASTRONOMICAL_UNIT,
  proxima: lightYearsToMeters(4.24),
  "galactic-center": lightYearsToMeters(26_000),
  andromeda: lightYearsToMeters(2_537_000),
};

export function isDestinationId(value: string | null | undefined): value is DestinationId {
  return (DESTINATION_IDS as readonly string[]).includes(value ?? "");
}

export const SPEED_STOP_IDS = ["car", "parker", "half", "ninety", "ninety-nine", "four-nines"] as const;
export type SpeedStopId = (typeof SPEED_STOP_IDS)[number];

const gapFromMetersPerSecond = (v: number): number => 1 - v / SPEED_OF_LIGHT;

/** Labelled stops as exact gaps (1 − β). Car: 490 km/h; Parker Solar Probe: 192 km/s. */
export const SPEED_STOPS: ReadonlyArray<{ id: SpeedStopId; gap: number }> = [
  { id: "car", gap: gapFromMetersPerSecond(490 / 3.6) },
  { id: "parker", gap: gapFromMetersPerSecond(192_000) },
  { id: "half", gap: 0.5 },
  { id: "ninety", gap: 0.1 },
  { id: "ninety-nine", gap: 0.01 },
  { id: "four-nines", gap: 1e-4 },
];
