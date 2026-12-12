/** Gravity Clocks places (docs/product-spec.md § Phase 2). Every mass and radius is sourced here. */
import { EARTH_MASS, EARTH_RADIUS, GPS_ORBIT_RADIUS, SUN_MASS, SUN_RADIUS } from "../../physics";

export const PLACE_IDS = [
  "sea-level",
  "everest",
  "iss",
  "gps",
  "sun",
  "white-dwarf",
  "neutron-star",
  "black-hole",
] as const;
export type PlaceId = (typeof PLACE_IDS)[number];

/**
 * How a clock sits at a place:
 * - `surface`: at rest at distance r from the centre of a body of this mass and radius;
 * - `orbit`: on a circular orbit of radius r around the body (moving, so speed counts too);
 * - `hole`: hovering at a distance the user picks, in multiples of the horizon radius r_s.
 */
export type Place =
  | { kind: "surface"; mass: number; radius: number; r: number }
  | { kind: "orbit"; mass: number; r: number }
  | { kind: "hole"; mass: number };

/** Mount Everest summit height above sea level, m (2020 China–Nepal survey). */
export const EVEREST_HEIGHT = 8_849;
/** ISS orbit altitude, m (it varies between about 400 and 420 km). */
export const ISS_ALTITUDE = 420e3;
/** Sirius B, the nearest white dwarf: about 1.02 solar masses in a 5,800 km ball. */
const WHITE_DWARF = { mass: 1.018 * SUN_MASS, radius: 5_800e3 };
/** A typical neutron star: 1.4 solar masses, 12 km radius. */
const NEUTRON_STAR = { mass: 1.4 * SUN_MASS, radius: 12e3 };

export const PLACES: Readonly<Record<PlaceId, Place>> = {
  "sea-level": { kind: "surface", mass: EARTH_MASS, radius: EARTH_RADIUS, r: EARTH_RADIUS },
  everest: { kind: "surface", mass: EARTH_MASS, radius: EARTH_RADIUS, r: EARTH_RADIUS + EVEREST_HEIGHT },
  iss: { kind: "orbit", mass: EARTH_MASS, r: EARTH_RADIUS + ISS_ALTITUDE },
  gps: { kind: "orbit", mass: EARTH_MASS, r: GPS_ORBIT_RADIUS },
  sun: { kind: "surface", mass: SUN_MASS, radius: SUN_RADIUS, r: SUN_RADIUS },
  "white-dwarf": { kind: "surface", ...WHITE_DWARF, r: WHITE_DWARF.radius },
  "neutron-star": { kind: "surface", ...NEUTRON_STAR, r: NEUTRON_STAR.radius },
  "black-hole": { kind: "hole", mass: 10 * SUN_MASS },
};

/** Places on an orbit around the Earth: the combined (speed + gravity vs sea level) mode applies. */
export const ORBIT_IDS: readonly PlaceId[] = ["iss", "gps"];

export function isPlaceId(value: string | null | undefined): value is PlaceId {
  return (PLACE_IDS as readonly string[]).includes(value ?? "");
}
