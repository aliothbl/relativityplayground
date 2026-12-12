import { useMemo } from "react";
import { formatPercent } from "../../lib/format";
import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";
import {
  SHIP_PX,
  TRACK_FROM,
  TRACK_PX,
  contractionView,
  drawnAt,
  rulerText,
} from "../../scenarios/effects/contraction";
import ContractionExplain from "./ContractionExplain";
import { useAnimatedValue } from "./useAnimatedValue";

const END = TRACK_FROM + TRACK_PX;
const LINE_Y = 32;

/** Ship pointing right: `x` is its tail, `len` its length along the motion (height never changes). */
function ship(x: number, len: number): string {
  return `${x},14 ${x + len * 0.75},14 ${x + len},20 ${x + len * 0.75},26 ${x},26`;
}

/**
 * "Shorter trip": two rows, one per frame. From Earth the distance keeps its length and the ship
 * is contracted; for the traveler the ship is normal and the distance is contracted. The drawing
 * eases between speeds (reduced motion: no easing); the labels always print the exact values.
 */
export default function ContractionVisual({
  gap,
  distanceM,
  gamma,
  destination,
  speed,
  locale,
}: {
  gap: number;
  distanceM: number;
  gamma: number;
  destination: string;
  speed: string;
  locale: Locale;
}) {
  const o = { locale };
  const view = useMemo(() => contractionView(gap, distanceM), [gap, distanceM]);
  const shown = useAnimatedValue(view.factor);
  const { tripPx, shipPx } = drawnAt(shown);
  const rest = rulerText(view.restM, locale);
  const contracted = rulerText(view.contractedM, locale);

  return (
    <div
      className="space-y-3"
      data-testid="contraction"
      data-factor={view.factor}
      data-shown={shown}
    >
      <p className="text-sm" data-testid="contraction-caption">
        {m.contraction_caption({}, o)}
      </p>
      <div>
        <p className="text-sm font-medium">{m.contraction_row_earth({}, o)}</p>
        <svg
          viewBox="0 0 320 44"
          className="w-full"
          role="img"
          aria-label={m.contraction_earth_label(
            {
              destination,
              rest,
              percent: formatPercent(view.factor, locale, 2),
            },
            o,
          )}
          data-testid="contraction-earth-row"
        >
          <line
            x1={TRACK_FROM}
            y1={LINE_Y}
            x2={END}
            y2={LINE_Y}
            className="stroke-slate-400"
            strokeDasharray="4 4"
          />
          <circle cx={TRACK_FROM} cy={LINE_Y} r="8" className="fill-sky-500" />
          <circle cx={END} cy={LINE_Y} r="6" className="fill-amber-400" />
          <polygon
            points={ship(TRACK_FROM + 16, shipPx)}
            className="fill-accent dark:fill-indigo-300"
            data-testid="contraction-ship"
            data-width={shipPx}
          />
        </svg>
      </div>
      <div>
        <p className="text-sm font-medium">{m.contraction_row_you({}, o)}</p>
        <svg
          viewBox="0 0 320 44"
          className="w-full"
          role="img"
          aria-label={m.contraction_you_label({ destination, contracted }, o)}
          data-testid="contraction-you-row"
        >
          <line
            x1={TRACK_FROM}
            y1={LINE_Y}
            x2={END}
            y2={LINE_Y}
            className="stroke-slate-400 opacity-30"
            strokeDasharray="4 4"
          />
          <circle
            cx={END}
            cy={LINE_Y}
            r="6"
            className="fill-amber-400 opacity-25"
          />
          <line
            x1={TRACK_FROM}
            y1={LINE_Y}
            x2={TRACK_FROM + tripPx}
            y2={LINE_Y}
            className="stroke-amber-500"
            strokeWidth="3"
            data-testid="contraction-trip"
            data-width={tripPx}
          />
          <circle cx={TRACK_FROM} cy={LINE_Y} r="8" className="fill-sky-500" />
          <circle
            cx={TRACK_FROM + tripPx}
            cy={LINE_Y}
            r="6"
            className="fill-amber-400"
          />
          <polygon
            points={ship(TRACK_FROM + 16, SHIP_PX)}
            className="fill-accent dark:fill-indigo-300"
          />
        </svg>
      </div>
      <p className="font-semibold" data-testid="contraction-ruler">
        {m.contraction_ruler({ rest, contracted }, o)}
      </p>
      <ContractionExplain
        view={view}
        gap={gap}
        gamma={gamma}
        destination={destination}
        speed={speed}
        locale={locale}
      />
    </div>
  );
}
