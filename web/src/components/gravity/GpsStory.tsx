import { Slider } from "radix-ui";
import type { Locale } from "../../lib/locales";
import { formatNumber } from "../../lib/format";
import { m } from "../../paraglide/messages.js";
import {
  formatDistance,
  GPS_DAY_STEP,
  GPS_MAX_DAYS,
  gpsBars,
  MAP_WIDTH_M,
  positionErrorAfter,
  SCALE_BAR_M,
  signedMicro,
} from "../../scenarios/gravity/gps";

const BAR_TEXT = {
  gravity: m.gps_bar_gravity,
  speed: m.gps_bar_speed,
  net: m.gps_bar_net,
} as const;

const MAP = { w: 320, h: 160 };
const PX_PER_M = MAP.w / MAP_WIDTH_M;
const YOU = { x: MAP.w / 2 - 70, y: MAP.h / 2 };

/**
 * GPS story panel: the drift split into gravity and speed (all from gpsDrift()), and a "what if"
 * switch that shows the position error growing day by day on an inline SVG map (no tiles, P-5).
 */
export default function GpsStory({
  days,
  correctionOff,
  onDays,
  onCorrectionOff,
  locale,
}: {
  days: number;
  correctionOff: boolean;
  onDays: (days: number) => void;
  onCorrectionOff: (off: boolean) => void;
  locale: Locale;
}) {
  const o = { locale };
  const bars = gpsBars();
  const shown = Object.fromEntries(bars.map((b) => [b.id, signedMicro(b.shown, locale)])) as Record<
    "gravity" | "speed" | "net",
    string
  >;
  const error = positionErrorAfter(days, correctionOff);
  const distance = formatDistance(error, locale);
  const daysText = days === 1 ? m.gps_days_value_one({}, o) : m.gps_days_value({ days: formatNumber(days, locale) }, o);
  const dotX = YOU.x + error * PX_PER_M;

  return (
    <section aria-labelledby="gps-heading" className="space-y-4 rounded-lg border border-slate-300 p-4" data-testid="gps-story">
      <h2 id="gps-heading" className="text-lg font-semibold">
        {m.gps_heading({}, o)}
      </h2>
      <p>{m.gps_intro({}, o)}</p>

      <section aria-labelledby="gps-bars-heading" className="space-y-2">
        <h3 id="gps-bars-heading" className="font-semibold">
          {m.gps_bars_heading({}, o)}
        </h3>
        <ul
          className="space-y-3"
          aria-label={m.gps_bars_label({ gravity: shown.gravity, speed: shown.speed, net: shown.net }, o)}
        >
          {bars.map((b) => (
            <li key={b.id} className="space-y-1" data-testid={`gps-bar-${b.id}`} data-value={b.value}>
              <div className="flex justify-between gap-2 text-sm">
                <span>{BAR_TEXT[b.id]({}, o)}</span>
                <span className="font-semibold tabular-nums" data-testid={`gps-bar-${b.id}-value`}>
                  {m.gps_bar_value({ value: shown[b.id] }, o)}
                </span>
              </div>
              <div className="h-3 rounded-full bg-slate-200 dark:bg-slate-700" aria-hidden="true">
                <div
                  className={`h-3 rounded-full ${b.value >= 0 ? "bg-accent" : "bg-amber-500"}`}
                  style={{ width: `${(b.fraction * 100).toFixed(2)}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      </section>

      <p className="text-sm" data-testid="gps-correction-note">
        {m.gps_correction_note({}, o)}
      </p>
      <label className="flex items-center gap-3">
        <input
          type="checkbox"
          checked={correctionOff}
          onChange={(e) => onCorrectionOff(e.target.checked)}
          className="size-5 accent-[var(--color-accent)]"
          data-testid="gps-correction-off"
        />
        <span>{m.gps_correction_off({}, o)}</span>
      </label>

      <fieldset className="space-y-2">
        <legend className="font-medium">{m.gps_days_label({}, o)}</legend>
        <p className="font-semibold tabular-nums" data-testid="gps-days-readout">
          {daysText}
        </p>
        <Slider.Root
          min={0}
          max={GPS_MAX_DAYS}
          step={GPS_DAY_STEP}
          value={[days]}
          onValueChange={([d]) => {
            if (d !== undefined) onDays(d);
          }}
          className="relative flex h-8 touch-none select-none items-center"
          data-testid="gps-days-slider"
        >
          <Slider.Track className="relative h-2 grow rounded-full bg-slate-300">
            <Slider.Range className="absolute h-full rounded-full bg-accent" />
          </Slider.Track>
          <Slider.Thumb
            aria-label={m.gps_days_label({}, o)}
            aria-valuetext={daysText}
            className="block size-7 rounded-full border-2 border-accent bg-white shadow outline-offset-2"
            data-testid="gps-days-thumb"
          />
        </Slider.Root>
      </fieldset>

      <p className="font-semibold" role="status" data-testid="gps-error" data-meters={error}>
        {correctionOff ? m.gps_error_off({ distance }, o) : m.gps_error_on({}, o)}
      </p>

      <svg
        viewBox={`0 0 ${MAP.w} ${MAP.h}`}
        className="w-full rounded border border-slate-300 bg-emerald-50 dark:bg-slate-800"
        role="img"
        aria-label={m.gps_map_label({ distance }, o)}
        data-testid="gps-map"
      >
        {/* A made-up street grid: no map tiles, nothing leaves the site. */}
        {[40, 80, 120].map((y) => (
          <line key={`h${y}`} x1="0" y1={y} x2={MAP.w} y2={y} className="stroke-slate-300 dark:stroke-slate-600" strokeWidth="6" />
        ))}
        {[40, 110, 180, 250].map((x) => (
          <line key={`v${x}`} x1={x} y1="0" x2={x} y2={MAP.h} className="stroke-slate-300 dark:stroke-slate-600" strokeWidth="6" />
        ))}
        <circle cx={YOU.x} cy={YOU.y} r="7" className="fill-sky-500" data-testid="gps-map-you" />
        <text x={YOU.x} y={YOU.y - 12} textAnchor="middle" className="fill-slate-800 text-[10px] dark:fill-slate-100">
          {m.gps_map_you({}, o)}
        </text>
        <g
          className="transition-transform duration-700 ease-out motion-reduce:transition-none"
          style={{ transform: `translateX(${(dotX - YOU.x).toFixed(2)}px)` }}
          data-testid="gps-map-dot"
          data-x={dotX}
        >
          <circle cx={YOU.x} cy={YOU.y} r="6" className="fill-red-600" opacity={correctionOff ? 1 : 0} />
          {correctionOff && error > 0 && (
            <text x={YOU.x} y={YOU.y + 20} textAnchor="middle" className="fill-red-700 text-[10px] dark:fill-red-300">
              {m.gps_map_gps({}, o)}
            </text>
          )}
        </g>
        <g transform={`translate(12 ${MAP.h - 14})`}>
          <line x1="0" y1="0" x2={SCALE_BAR_M * PX_PER_M} y2="0" className="stroke-slate-800 dark:stroke-slate-100" strokeWidth="2" />
          <text x="0" y="-4" className="fill-slate-800 text-[9px] dark:fill-slate-100">
            {m.gps_map_scale({ distance: formatDistance(SCALE_BAR_M, locale) }, o)}
          </text>
        </g>
      </svg>
    </section>
  );
}
