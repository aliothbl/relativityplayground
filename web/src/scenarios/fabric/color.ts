/**
 * Colorblind-safe clock-rate ramp (viridis stops, perceptually uniform). t = 0 is the scene's
 * fastest clock (yellow), t = 1 its slowest (deep purple). Normalized per scene on log deficit.
 */
const VIRIDIS: ReadonlyArray<readonly [number, number, number]> = [
  [0.993, 0.906, 0.144],
  [0.741, 0.873, 0.149],
  [0.478, 0.821, 0.318],
  [0.267, 0.749, 0.441],
  [0.135, 0.659, 0.518],
  [0.128, 0.567, 0.551],
  [0.164, 0.471, 0.558],
  [0.207, 0.372, 0.553],
  [0.253, 0.265, 0.53],
  [0.283, 0.141, 0.458],
  [0.267, 0.005, 0.329],
];

/** Normalized position of a log deficit within [min, max]; a flat scene maps to the middle. */
export function rampPosition(logDeficit: number, min: number, max: number): number {
  if (!(max > min)) return 0.5;
  return Math.min(1, Math.max(0, (logDeficit - min) / (max - min)));
}

export function rampRgb(t: number): [number, number, number] {
  const x = Math.min(1, Math.max(0, t)) * (VIRIDIS.length - 1);
  const i = Math.min(VIRIDIS.length - 2, Math.floor(x));
  const f = x - i;
  const a = VIRIDIS[i]!;
  const b = VIRIDIS[i + 1]!;
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
}

/** rampRgb written into `out` at `offset` (no allocation: the 3D mesh colors ~17k vertices per update). */
export function rampRgbInto(t: number, out: Float32Array, offset: number): void {
  const x = Math.min(1, Math.max(0, t)) * (VIRIDIS.length - 1);
  const i = Math.min(VIRIDIS.length - 2, Math.floor(x));
  const f = x - i;
  const a = VIRIDIS[i]!;
  const b = VIRIDIS[i + 1]!;
  out[offset] = a[0] + (b[0] - a[0]) * f;
  out[offset + 1] = a[1] + (b[1] - a[1]) * f;
  out[offset + 2] = a[2] + (b[2] - a[2]) * f;
}

export function rampCss(t: number): string {
  const [r, g, b] = rampRgb(t).map((c) => Math.round(c * 255));
  return `rgb(${r} ${g} ${b})`;
}

/** CSS gradient stops for the legend (fast → slow). */
export const rampGradient = (): string =>
  `linear-gradient(to right, ${VIRIDIS.map((_, i) => rampCss(i / (VIRIDIS.length - 1))).join(", ")})`;
