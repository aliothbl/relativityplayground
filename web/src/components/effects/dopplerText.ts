import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";
import { type Shift, formatNm } from "../../scenarios/effects/doppler";
import { type ColorName, XRAY_MAX_NM } from "../../scenarios/effects/spectrum";

const COLOR: Record<ColorName, (i: object, o: { locale: Locale }) => string> = {
  violet: m.color_violet,
  blue: m.color_blue,
  cyan: m.color_cyan,
  green: m.color_green,
  yellow: m.color_yellow,
  orange: m.color_orange,
  red: m.color_red,
};

export const nmText = (nm: number, locale: Locale): string =>
  m.doppler_nm({ value: formatNm(nm, locale) }, { locale });

/** Name of the light on its own: a color, or the invisible band it falls in. */
export function lightName(s: Shift, locale: Locale): string {
  const o = { locale };
  if (s.color) return COLOR[s.color]({}, o);
  if (s.band === "infrared") return m.lab_sf_infrared({}, o);
  return s.nm < XRAY_MAX_NM ? m.lab_sf_xrays({}, o) : m.lab_sf_ultraviolet({}, o);
}

/** "Ahead: 289 nm, ultraviolet — its brightest light is invisible to your eyes" (never color alone). */
export function readout(s: Shift, direction: string, locale: Locale): string {
  const o = { locale };
  const nm = nmText(s.nm, locale);
  if (s.color)
    return m.doppler_readout_visible(
      { direction, nm, color: COLOR[s.color]({}, o) },
      o,
    );
  if (s.band === "infrared") return m.doppler_readout_ir({ direction, nm }, o);
  if (s.nm < XRAY_MAX_NM) return m.doppler_readout_xray({ direction, nm }, o);
  return m.doppler_readout_uv({ direction, nm }, o);
}
