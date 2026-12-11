import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";
import { rampGradient } from "../../scenarios/fabric/color";
import { formatDuration } from "../../scenarios/space-trip/duration";
import { JULIAN_YEAR } from "../../physics";

/** Color scale: the scene's fastest and slowest clocks (log deficit range from view.colorRange). */
export default function Legend({
  min,
  max,
  blackHole,
  locale,
}: {
  min: number;
  max: number;
  blackHole: boolean;
  locale: Locale;
}) {
  const o = { locale };
  const lost = (logDeficit: number) => formatDuration(10 ** logDeficit * JULIAN_YEAR, locale);
  return (
    <figure className="space-y-1 text-sm" data-testid="legend">
      <div
        role="img"
        aria-label={m.fabric_legend_label({}, o)}
        className="h-3 rounded-full"
        style={{ backgroundImage: rampGradient() }}
      />
      <figcaption className="flex justify-between gap-4">
        <span data-testid="legend-fast">{m.fabric_legend_fast({ lost: lost(min) }, o)}</span>
        <span className="text-right" data-testid="legend-slow">
          {blackHole ? m.fabric_legend_horizon({}, o) : m.fabric_legend_slow({ lost: lost(max) }, o)}
        </span>
      </figcaption>
    </figure>
  );
}
