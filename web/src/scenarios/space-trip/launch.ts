/** Pure helpers for the Launch animation (presentation only: results never depend on it). */

/** About 3 s, per task 5.0 success criteria. */
export const LAUNCH_SECONDS = 3;
/** Full turns of the Earth clock hand over one launch; the traveler's hand turns 1/γ as often. */
export const EARTH_TURNS = 3;

/** Hand angle in degrees after `progress` (0…1) of the launch, for a clock running at `rate` (1 = Earth, 1/γ = traveler). */
export function handAngle(progress: number, rate: number): number {
  const p = Math.min(Math.max(progress, 0), 1);
  return (p * EARTH_TURNS * rate * 360) % 360;
}

/** Ship position along the track (0 = Earth, 1 = destination); a round trip goes out and back. */
export function shipPosition(progress: number, roundTrip: boolean): number {
  const p = Math.min(Math.max(progress, 0), 1);
  if (!roundTrip) return p;
  return p <= 0.5 ? p * 2 : (1 - p) * 2;
}

/** Which way the ship faces: 1 towards the destination, −1 towards Earth (it turns at the destination). */
export function shipHeading(progress: number, roundTrip: boolean): 1 | -1 {
  return roundTrip && progress > 0.5 ? -1 : 1;
}
