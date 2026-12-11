/**
 * Physical constants and unit conversions in SI units — mirror of
 * `relativity_playground.constants` (python/). Values are exact by definition (SI 2019, IAU 2012).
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

export const lightYearsToMeters = (lightYears: number): number => lightYears * LIGHT_YEAR;
export const kilometersToMeters = (kilometers: number): number => kilometers * KILOMETER;
export const secondsToYears = (seconds: number): number => seconds / JULIAN_YEAR;
export const yearsToSeconds = (years: number): number => years * JULIAN_YEAR;
