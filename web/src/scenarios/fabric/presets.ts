/** Object presets for Spacetime Fabric (docs/spacetime-fabric-spec.md § User experience 1). */
import { EARTH_MASS, EARTH_RADIUS, SUN_MASS, SUN_RADIUS } from "../../physics";

export const PRESET_IDS = ["earth", "sun", "white-dwarf", "neutron-star", "black-hole"] as const;
export type PresetId = (typeof PRESET_IDS)[number];

/** Mass in kg and radius in km (null: a black hole has no surface). */
export const PRESETS: Readonly<Record<PresetId, { mass: number; radiusKm: number | null }>> = {
  earth: { mass: EARTH_MASS, radiusKm: EARTH_RADIUS / 1000 },
  sun: { mass: SUN_MASS, radiusKm: SUN_RADIUS / 1000 },
  // Sirius B, the nearest white dwarf: about 1.02 solar masses in an Earth-sized ball.
  "white-dwarf": { mass: 1.018 * SUN_MASS, radiusKm: 5_800 },
  "neutron-star": { mass: 1.4 * SUN_MASS, radiusKm: 12 },
  "black-hole": { mass: 10 * SUN_MASS, radiusKm: null },
};

export function isPresetId(value: string | null | undefined): value is PresetId {
  return (PRESET_IDS as readonly string[]).includes(value ?? "");
}
