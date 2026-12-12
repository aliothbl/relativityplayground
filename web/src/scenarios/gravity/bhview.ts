/**
 * Black-hole top-down view (SPEC gravity-black-hole-view): radial mapping from r / r_s to pixels.
 * The scale is logarithmic in the distance *to the horizon*, log10(r/r_s − 1), so 1.01 r_s sits
 * visibly outside the black disc and 100 r_s still fits at the edge of a 360 px phone.
 */
import { BH_DISTANCE, tidy } from "./scale";

/** SVG viewBox size (square) and centre. */
export const VIEW = 320;
export const CENTER = VIEW / 2;
/** Horizon disc radius, px. */
export const HORIZON_PX = 22;
/** Gap between the horizon and the closest ship position (1.01 r_s), px. */
export const NEAR_GAP_PX = 10;
/** Pixel radius of the farthest position (100 r_s); stays inside the view with room for labels. */
export const FAR_PX = 140;
/** Tick marks drawn on the view, in multiples of r_s. */
export const TICKS: readonly number[] = [1.5, 3, 10, 100];

const LOG_NEAR = Math.log10(BH_DISTANCE.min - 1); // −2
const LOG_FAR = Math.log10(BH_DISTANCE.max - 1); // log10 99
const NEAR_PX = HORIZON_PX + NEAR_GAP_PX;

/** r / r_s (1.01–100) → radius in px; monotonic, always > HORIZON_PX. */
export function radiusPx(multiple: number): number {
  const m = Math.min(Math.max(multiple, BH_DISTANCE.min), BH_DISTANCE.max);
  const f = (Math.log10(m - 1) - LOG_NEAR) / (LOG_FAR - LOG_NEAR);
  return NEAR_PX + f * (FAR_PX - NEAR_PX);
}

/** Radius in px (e.g. a drag) → r / r_s, clamped to the slider's range and tidied like the slider. */
export function multipleAt(px: number): number {
  const f = (px - NEAR_PX) / (FAR_PX - NEAR_PX);
  const m = 1 + 10 ** (LOG_NEAR + Math.min(Math.max(f, 0), 1) * (LOG_FAR - LOG_NEAR));
  return tidy(m, BH_DISTANCE);
}

/** Ship centre for a distance and an angle (radians, 0 = right, counter-clockwise on screen). */
export function shipPoint(multiple: number, angle: number): { x: number; y: number } {
  const r = radiusPx(multiple);
  return { x: CENTER + r * Math.cos(angle), y: CENTER - r * Math.sin(angle) };
}
