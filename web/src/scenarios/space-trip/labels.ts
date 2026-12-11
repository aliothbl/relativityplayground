/** Message lookups for scenario ids (kept out of components so the mapping is typed and testable). */
import { m } from "../../paraglide/messages.js";
import type { Locale } from "../../lib/locales";
import { formatNumber } from "../../lib/format";
import type { DestinationId } from "./presets";
import type { Destination } from "./state";

export function destinationName(id: DestinationId, locale: Locale): string {
  const o = { locale };
  switch (id) {
    case "moon":
      return m.dest_moon({}, o);
    case "mars":
      return m.dest_mars({}, o);
    case "sun":
      return m.dest_sun({}, o);
    case "proxima":
      return m.dest_proxima({}, o);
    case "galactic-center":
      return m.dest_galactic_center({}, o);
    case "andromeda":
      return m.dest_andromeda({}, o);
  }
}

/** Display name of any destination: preset name or the formatted custom distance. */
export function destinationLabel(d: Destination, locale: Locale): string {
  if (d.kind === "preset") return destinationName(d.id, locale);
  const value = formatNumber(d.value, locale);
  return d.unit === "ly" ? m.distance_ly({ value }, { locale }) : m.distance_km({ value }, { locale });
}
