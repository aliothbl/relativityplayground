import { useMemo } from "react";
import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";
import {
  VIEW,
  diagramLayout,
  diagramModel,
} from "../../scenarios/effects/diagram";
import { formatDuration } from "../../scenarios/space-trip/duration";
import DiagramExplain from "./DiagramExplain";

const PLOT = {
  x: VIEW.left,
  y: VIEW.top,
  w: VIEW.width - VIEW.left - VIEW.right,
  h: VIEW.height - VIEW.top - VIEW.bottom,
};

/**
 * "Spacetime" (Curious level): a static Minkowski diagram of the trip. Earth time goes up and
 * distance right in equal units, so light runs at 45°. Static SVG (no animation): reduced motion
 * needs nothing. The end labels format the same `tripTimes` values as the results card.
 */
export default function SpacetimeDiagram({
  gap,
  distanceM,
  roundTrip,
  destination,
  locale,
}: {
  gap: number;
  distanceM: number;
  roundTrip: boolean;
  destination: string;
  locale: Locale;
}) {
  const o = { locale };
  const model = useMemo(
    () => diagramModel(distanceM, gap, roundTrip),
    [distanceM, gap, roundTrip],
  );
  const { x, t } = useMemo(() => diagramLayout(model), [model]);
  const earth = formatDuration(model.earthS, locale);
  const traveler = formatDuration(model.travelerS, locale);
  const step = formatDuration(model.step, locale);
  const pts = (es: { x: number; t: number }[]) =>
    es.map((e) => `${x(e.x)},${t(e.t)}`).join(" ");
  // Light cone from departure: long enough to leave the plot on both sides (clipped).
  const L = t.domain()[1]! * 2;
  const cone = pts([
    { x: -L, t: L },
    { x: 0, t: 0 },
    { x: L, t: L },
  ]);
  // "light" sits just under the right edge of the cone, below the destination line.
  const lightAt = Math.min(x.domain()[1]!, t.domain()[1]!) * 0.42;
  const label = (roundTrip ? m.diagram_label_round : m.diagram_label_one_way)(
    { destination, earth, traveler },
    o,
  );

  return (
    <div
      className="space-y-3"
      data-testid="diagram"
      data-round-trip={roundTrip}
      data-earth-ticks={model.earthTicks.length}
      data-traveler-ticks={model.travelerTicks.length}
    >
      <p className="text-sm" data-testid="diagram-caption">
        {m.diagram_caption({ step }, o)}
      </p>
      <svg
        viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
        className="mx-auto w-full max-w-sm"
        role="img"
        aria-label={label}
        data-testid="diagram-svg"
      >
        <defs>
          <clipPath id="diagram-plot">
            <rect x={PLOT.x} y={PLOT.y} width={PLOT.w} height={PLOT.h} />
          </clipPath>
        </defs>
        <rect
          x={PLOT.x}
          y={PLOT.y}
          width={PLOT.w}
          height={PLOT.h}
          className="fill-slate-50 stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-600"
        />
        <g clipPath="url(#diagram-plot)">
          <polygon
            points={cone}
            className="fill-amber-300/25 stroke-amber-500"
            strokeDasharray="4 3"
            data-testid="diagram-cone"
          />
          <line
            x1={x(model.distance)}
            y1={PLOT.y}
            x2={x(model.distance)}
            y2={PLOT.y + PLOT.h}
            className="stroke-slate-400"
            strokeDasharray="2 4"
          />
          <polyline
            points={pts(model.earth)}
            className="fill-none stroke-sky-500"
            strokeWidth="3"
            data-testid="diagram-earth-line"
          />
          <polyline
            points={pts(model.traveler)}
            className="fill-none stroke-accent dark:stroke-indigo-300"
            strokeWidth="3"
            strokeLinejoin="round"
            data-testid="diagram-traveler-line"
          />
          {model.earthTicks.map((e, i) => (
            <circle
              key={`e${i}`}
              cx={x(e.x)}
              cy={t(e.t)}
              r="3"
              className="fill-sky-700 dark:fill-sky-200"
            />
          ))}
          {model.travelerTicks.map((e, i) => (
            <circle
              key={`t${i}`}
              cx={x(e.x)}
              cy={t(e.t)}
              r="3"
              className="fill-indigo-900 dark:fill-indigo-100"
            />
          ))}
        </g>
        <text
          transform={`translate(${x(lightAt) + 6},${t(lightAt) + 6}) rotate(-45)`}
          className="fill-amber-700 text-[11px] dark:fill-amber-300"
          data-testid="diagram-light"
        >
          {m.diagram_light({}, o)}
        </text>
        <text
          x={Math.min(Math.max(x(model.distance), PLOT.x + 48), PLOT.x + PLOT.w - 48)}
          y={PLOT.y + PLOT.h + 14}
          textAnchor="middle"
          className="fill-current text-[11px]"
          data-testid="diagram-destination"
        >
          {destination}
        </text>
        <text
          x={PLOT.x}
          y={VIEW.height - 4}
          className="fill-current text-[12px]"
        >
          {`↑ ${m.diagram_axis_time({}, o)}`}
        </text>
        <text
          x={PLOT.x + PLOT.w}
          y={VIEW.height - 4}
          textAnchor="end"
          className="fill-current text-[12px]"
        >
          {`${m.diagram_axis_distance({}, o)} →`}
        </text>
      </svg>
      <ul className="flex flex-wrap gap-x-6 gap-y-1 text-sm font-medium">
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="h-1 w-5 rounded bg-sky-500" />
          <span data-testid="diagram-earth-label">
            {m.diagram_earth({ time: earth }, o)}
          </span>
        </li>
        <li className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="h-1 w-5 rounded bg-accent dark:bg-indigo-300"
          />
          <span data-testid="diagram-traveler-label">
            {m.diagram_traveler({ time: traveler }, o)}
          </span>
        </li>
      </ul>
      {!roundTrip && (
        <p className="text-sm" data-testid="diagram-one-way">
          {m.diagram_one_way({}, o)}
        </p>
      )}
      <DiagramExplain
        model={model}
        earth={earth}
        traveler={traveler}
        locale={locale}
      />
    </div>
  );
}
