/**
 * Physical constants and unit conversions in SI units — mirror of
 * `relativity_playground.constants` (python/). Special-relativity values are exact (SI 2019, IAU 2012);
 * gravity uses G (CODATA 2018, measured) and IAU 2015 nominal Sun/Earth values; masses = GM / G.
 */

/** Speed of light in vacuum, m/s (exact, SI). */
export const SPEED_OF_LIGHT = 299_792_458;
export const SECONDS_PER_DAY = 86_400;
/** Julian year, s (exact, IAU). The year used everywhere. */
export const JULIAN_YEAR = 365.25 * SECONDS_PER_DAY;
/** Light-year, m: c × Julian year (exact, IAU). */
export const LIGHT_YEAR = SPEED_OF_LIGHT * JULIAN_YEAR;
/** Kilometre, m. */
export const KILOMETER = 1_000;
/** Astronomical unit, m (exact, IAU 2012). */
export const ASTRONOMICAL_UNIT = 149_597_870_700;
/** Newtonian constant of gravitation G, m³ kg⁻¹ s⁻² (CODATA 2018, measured). */
export const GRAVITATIONAL_CONSTANT = 6.6743e-11;
/** Nominal solar mass parameter GM, m³/s² (IAU 2015 B3). */
export const SUN_GM = 1.3271244e20;
/** Solar mass, kg: nominal GM / G (about 1.989e30). */
export const SUN_MASS = SUN_GM / GRAVITATIONAL_CONSTANT;
/** Nominal solar radius (photosphere), m (IAU 2015 B3). */
export const SUN_RADIUS = 6.957e8;
/** Nominal terrestrial mass parameter GM, m³/s² (IAU 2015 B3). */
export const EARTH_GM = 3.986004e14;
/** Earth mass, kg: nominal GM / G (about 5.972e24). */
export const EARTH_MASS = EARTH_GM / GRAVITATIONAL_CONSTANT;
/** Nominal equatorial Earth radius (sea level), m (IAU 2015 B3). */
export const EARTH_RADIUS = 6.3781e6;
/** Standard acceleration of gravity g, m/s² (exact, CGPM 1901). */
export const STANDARD_GRAVITY = 9.80665;

export const lightYearsToMeters = (lightYears: number): number => lightYears * LIGHT_YEAR;
export const kilometersToMeters = (kilometers: number): number => kilometers * KILOMETER;
export const secondsToYears = (seconds: number): number => seconds / JULIAN_YEAR;
export const yearsToSeconds = (years: number): number => years * JULIAN_YEAR;
