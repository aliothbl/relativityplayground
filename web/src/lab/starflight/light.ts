/**
 * What a star's light looks like to the eye (lab module 6): the screen color of a blackbody and
 * the share of its light that is visible. A Doppler shift by D turns a blackbody at T into one at
 * D·T, so this one table serves the sky at rest and in flight. It only paints the picture: no
 * number on the page comes from here (those come from src/physics, P-1).
 */
import type { Rgb } from "../../scenarios/effects/spectrum";
import { VISIBLE_MAX_NM, VISIBLE_MIN_NM } from "../../scenarios/effects/spectrum";

/** h·c/k in nm·K (CODATA 2018, exact since the SI of 2019). */
const HC_OVER_K = 1.438776877e7;
const STEP_NM = 5;
/** Lowest log10 share kept: far below this nothing reaches the screen. */
const DARK = -12;

/** Color index B−V → temperature, K (Ballesteros 2012). */
export const temperature = (bv: number): number =>
  4600 * (1 / (0.92 * bv + 1.7) + 1 / (0.92 * bv + 0.62));

const lobe = (x: number, mu: number, below: number, above: number) =>
  Math.exp(-0.5 * ((x - mu) / (x < mu ? below : above)) ** 2);
/** CIE 1931 color matching functions, multi-lobe fit of Wyman, Sloan and Shirley (2013). */
const eye = (nm: number): readonly [number, number, number] => [
  1.056 * lobe(nm, 599.8, 37.9, 31) +
    0.362 * lobe(nm, 442, 16, 26.7) -
    0.065 * lobe(nm, 501.1, 20.4, 26.2),
  0.821 * lobe(nm, 568.8, 46.9, 40.5) + 0.286 * lobe(nm, 530.9, 16.3, 31.1),
  1.217 * lobe(nm, 437, 11.8, 36) + 0.681 * lobe(nm, 459, 26, 13.8),
];

export interface Glow {
  rgb: Rgb;
  /** log10 of the share of the star's light between 380 and 750 nm. */
  share: number;
}

/** Color and visible share of a blackbody at `kelvin`. */
export function glow(kelvin: number): Glow {
  let share = 0;
  const xyz = [0, 0, 0];
  const redEnd = HC_OVER_K / (VISIBLE_MAX_NM * kelvin);
  for (let nm = VISIBLE_MIN_NM + STEP_NM / 2; nm < VISIBLE_MAX_NM; nm += STEP_NM) {
    const x = HC_OVER_K / (nm * kelvin);
    // Planck's law per wavelength, as a share of the whole spectrum: (15/π⁴) x⁴/(eˣ − 1) dλ/λ.
    share += ((15 / Math.PI ** 4) * x ** 4 * STEP_NM) / nm / Math.expm1(x);
    // The same curve scaled by e^redEnd, so that a very cool star still has a color.
    const scaled = (x ** 4 / nm) * (Math.exp(redEnd - x) / -Math.expm1(-x));
    eye(nm).forEach((v, i) => (xyz[i]! += v * scaled));
  }
  const [x, y, z] = xyz as [number, number, number];
  const linear = [
    3.2406 * x - 1.5372 * y - 0.4986 * z,
    -0.9689 * x + 1.8758 * y + 0.0415 * z,
    0.0557 * x - 0.204 * y + 1.057 * z,
  ].map((v) => Math.max(v, 0));
  const top = Math.max(...linear);
  const [r, g, b] = linear.map((v) => Math.round(255 * (v / top) ** (1 / 2.2)));
  return {
    rgb: [r!, g!, b!],
    share: Math.max(Math.log10(share), DARK),
  };
}

/** The table covers every catalogue star (2,300–40,000 K) at every D up to 99.9% of c (1/45–45). */
export const TABLE = { from: 1.5, to: 6.5, size: 256 } as const;
export const GLOWS: readonly Glow[] = Array.from({ length: TABLE.size }, (_, i) =>
  glow(10 ** (TABLE.from + ((TABLE.to - TABLE.from) * i) / (TABLE.size - 1))),
);

/** Place of a temperature in the table, 0 to size − 1 (fractional). */
export const tableIndex = (kelvin: number): number =>
  Math.min(
    Math.max((Math.log10(kelvin) - TABLE.from) / (TABLE.to - TABLE.from), 0),
    1,
  ) *
  (TABLE.size - 1);

/** log10 visible share at a temperature, read between two rows of the table. */
export function shareAt(kelvin: number): number {
  const i = tableIndex(kelvin);
  const a = GLOWS[Math.floor(i)]!.share;
  const b = GLOWS[Math.ceil(i)]!.share;
  return a + (b - a) * (i - Math.floor(i));
}
