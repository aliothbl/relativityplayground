/**
 * Wavelength → screen color (SPEC effects-doppler). Pure.
 *
 * The visible band is 380–750 nm. Inside it, colors follow Dan Bruton's piecewise-linear
 * approximation of the spectrum (1996), with intensity falling to 30% at both ends of the band
 * and a 0.8 gamma. Outside it there is NO color: callers draw "invisible" instead (invariant).
 */
export const VISIBLE_MIN_NM = 380;
export const VISIBLE_MAX_NM = 750;
/** Shorter than this, "ultraviolet" reaches into X-rays. */
export const XRAY_MAX_NM = 10;

export type Band = "ultraviolet" | "visible" | "infrared";
export type ColorName =
  "violet" | "blue" | "cyan" | "green" | "yellow" | "orange" | "red";

export function band(nm: number): Band {
  if (nm < VISIBLE_MIN_NM) return "ultraviolet";
  if (nm > VISIBLE_MAX_NM) return "infrared";
  return "visible";
}

/** Everyday color name of a visible wavelength (printed next to the color: WCAG 1.4.1). */
export function colorName(nm: number): ColorName | null {
  if (band(nm) !== "visible") return null;
  if (nm < 450) return "violet";
  if (nm < 480) return "blue";
  // 500 nm (the Sun-like peak) sits mid-green, so tiny shifts near rest never flip its name.
  if (nm < 495) return "cyan";
  if (nm < 565) return "green";
  if (nm < 590) return "yellow";
  if (nm < 625) return "orange";
  return "red";
}

export type Rgb = readonly [number, number, number];

/** sRGB 0–255 for a visible wavelength, null outside 380–750 nm. */
export function wavelengthToRgb(nm: number): Rgb | null {
  if (!(nm >= VISIBLE_MIN_NM && nm <= VISIBLE_MAX_NM)) return null;
  let r: number;
  let g: number;
  let b: number;
  if (nm < 440) [r, g, b] = [-(nm - 440) / 60, 0, 1];
  else if (nm < 490) [r, g, b] = [0, (nm - 440) / 50, 1];
  else if (nm < 510) [r, g, b] = [0, 1, -(nm - 510) / 20];
  else if (nm < 580) [r, g, b] = [(nm - 510) / 70, 1, 0];
  else if (nm < 645) [r, g, b] = [1, -(nm - 645) / 65, 0];
  else [r, g, b] = [1, 0, 0];
  const edge =
    nm < 420
      ? 0.3 + (0.7 * (nm - 380)) / 40
      : nm > 700
        ? 0.3 + (0.7 * (750 - nm)) / 50
        : 1;
  const c = (v: number) => Math.round(255 * (v * edge) ** 0.8);
  return [c(r), c(g), c(b)];
}

export const rgbCss = ([r, g, b]: Rgb): string => `rgb(${r} ${g} ${b})`;
