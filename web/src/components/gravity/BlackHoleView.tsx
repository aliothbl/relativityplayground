import { useRef, useState } from "react";
import type { Locale } from "../../lib/locales";
import { formatNumber } from "../../lib/format";
import { m } from "../../paraglide/messages.js";
import { CENTER, HORIZON_PX, multipleAt, radiusPx, shipPoint, TICKS, VIEW } from "../../scenarios/gravity/bhview";
import { clockAt } from "../../scenarios/gravity/compute";
import { bhDistanceText, formatRate } from "../../scenarios/gravity/labels";
import { BH_DISTANCE } from "../../scenarios/gravity/scale";
import { rampRgb } from "../../scenarios/fabric/color";

const NEAR = clockAt("black-hole", BH_DISTANCE.min).deficit;
const FAR = clockAt("black-hole", BH_DISTANCE.max).deficit;

/** Viridis tint for the ship's clock: yellow far out, deep purple at the edge of the horizon. */
function tint(deficit: number): string {
  const t = (Math.log10(deficit) - Math.log10(FAR)) / (Math.log10(NEAR) - Math.log10(FAR));
  const [r, g, b] = rampRgb(t);
  return `rgb(${Math.round(r * 255)} ${Math.round(g * 255)} ${Math.round(b * 255)})`;
}

/**
 * 2D top-down black-hole view: horizon, photon sphere, distance rings and the ship at the slider's
 * distance (one state). Dragging the ship sets the same distance; the keyboard uses the slider.
 * The ship is static (no orbiting animation), so reduced motion needs nothing special.
 */
export default function BlackHoleView({
  bhDistance,
  onChange,
  locale,
}: {
  bhDistance: number;
  onChange: (multiple: number) => void;
  locale: Locale;
}) {
  const o = { locale };
  const svg = useRef<SVGSVGElement>(null);
  // Presentation only: the ship follows the pointer's direction; its distance is the state.
  const [angle, setAngle] = useState(Math.PI / 4);
  const dragging = useRef(false);
  const { rate, deficit } = clockAt("black-hole", bhDistance);
  const rateText = formatRate(rate, deficit, locale);
  const ship = shipPoint(bhDistance, angle);
  const labelLeft = ship.x > CENTER;

  function moveTo(clientX: number, clientY: number) {
    const box = svg.current?.getBoundingClientRect();
    if (!box) return;
    const x = ((clientX - box.left) / box.width) * VIEW - CENTER;
    const y = ((clientY - box.top) / box.height) * VIEW - CENTER;
    setAngle(Math.atan2(-y, x));
    onChange(multipleAt(Math.hypot(x, y)));
  }

  return (
    <figure className="space-y-2" data-testid="bh-view">
      <svg
        ref={svg}
        viewBox={`0 0 ${VIEW} ${VIEW}`}
        className="mx-auto w-full max-w-sm touch-none select-none rounded-lg bg-slate-900"
        role="img"
        aria-label={m.bh_view_label({ distance: bhDistanceText(bhDistance, locale), rate: rateText }, o)}
        onPointerDown={(e) => {
          dragging.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          moveTo(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (dragging.current) moveTo(e.clientX, e.clientY);
        }}
        onPointerUp={() => {
          dragging.current = false;
        }}
        onPointerCancel={() => {
          dragging.current = false;
        }}
      >
        {TICKS.map((t) => (
          <g key={t}>
            <circle
              cx={CENTER}
              cy={CENTER}
              r={radiusPx(t)}
              fill="none"
              className={t === 1.5 ? "stroke-amber-300" : "stroke-slate-600"}
              strokeWidth={t === 1.5 ? 1.5 : 1}
              strokeDasharray={t === 1.5 ? "5 4" : "2 4"}
              data-testid={t === 1.5 ? "bh-view-photon" : `bh-view-ring-${t}`}
            />
            {t !== 1.5 && (
              <text x={CENTER} y={CENTER + radiusPx(t) - 3} textAnchor="middle" className="fill-slate-300 text-[9px]">
                {`${formatNumber(t, locale)}×`}
              </text>
            )}
          </g>
        ))}
        <text x={CENTER} y={CENTER - radiusPx(1.5) - 4} textAnchor="middle" className="fill-amber-200 text-[9px]">
          {m.bh_view_photon({}, o)}
        </text>
        <circle cx={CENTER} cy={CENTER} r={HORIZON_PX} className="fill-black stroke-slate-400" data-testid="bh-view-horizon" />
        <text x={CENTER} y={CENTER + 3} textAnchor="middle" className="fill-slate-300 text-[8px]">
          {m.bh_view_horizon({}, o)}
        </text>
        <g data-testid="bh-view-ship" data-distance={bhDistance} data-x={ship.x} data-y={ship.y} className="cursor-grab">
          <circle cx={ship.x} cy={ship.y} r="7" fill={tint(deficit)} className="stroke-white" strokeWidth="2" />
          <text
            x={ship.x + (labelLeft ? -11 : 11)}
            y={ship.y + 4}
            textAnchor={labelLeft ? "end" : "start"}
            className="fill-white stroke-slate-900 text-[11px] font-semibold"
            strokeWidth="3"
            paintOrder="stroke"
            data-testid="bh-view-rate"
          >
            {`${m.bh_view_ship({}, o)}: ${rateText}`}
          </text>
        </g>
      </svg>
      <figcaption className="text-sm" data-testid="bh-view-caption">
        {m.bh_view_caption({}, o)}
      </figcaption>
    </figure>
  );
}
