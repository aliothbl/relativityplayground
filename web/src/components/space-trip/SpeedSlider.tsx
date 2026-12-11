import { Slider } from "radix-ui";
import { useRef } from "react";
import { formatPercent } from "../../lib/format";
import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";
import { type SpeedStopId, SPEED_STOPS } from "../../scenarios/space-trip/presets";
import { POSITION_MAX, gapToPosition, positionToGapSnapped } from "../../scenarios/space-trip/scale";

function stopLabel(id: SpeedStopId, gap: number, locale: Locale): string {
  if (id === "car") return m.stop_car({}, { locale });
  if (id === "parker") return m.stop_parker({}, { locale });
  return formatPercent(1 - gap, locale);
}

/** Log-scale speed slider (scale.ts) plus buttons that set each labelled stop's exact gap. */
export default function SpeedSlider({
  gap,
  onChange,
  locale,
}: {
  gap: number;
  onChange: (gap: number) => void;
  locale: Locale;
}) {
  const o = { locale };
  // Direction-aware snapping is for key steps only: a drag reports the pointer's absolute
  // position, so it snaps plainly (review 3.0 M-2: otherwise the thumb flickers at a stop).
  const viaKeys = useRef(false);
  const position = Math.round(gapToPosition(gap));
  const readout = m.speed_value({ percent: formatPercent(1 - gap, locale) }, o);

  return (
    <fieldset className="space-y-3">
      <legend className="font-medium">{m.summary_speed({}, o)}</legend>
      <p className="text-lg font-semibold tabular-nums" data-testid="speed-readout">
        {readout}
      </p>
      <Slider.Root
        min={0}
        max={POSITION_MAX}
        step={1}
        value={[position]}
        onValueChange={([p]) => {
          if (p !== undefined) onChange(positionToGapSnapped(p, SPEED_STOPS, viaKeys.current ? gap : undefined));
        }}
        onKeyDown={() => {
          viaKeys.current = true;
        }}
        onPointerDown={() => {
          viaKeys.current = false;
        }}
        className="relative flex h-8 touch-none select-none items-center"
        data-testid="speed-slider"
      >
        <Slider.Track className="relative h-2 grow rounded-full bg-slate-300">
          <Slider.Range className="absolute h-full rounded-full bg-accent" />
        </Slider.Track>
        <Slider.Thumb
          aria-label={m.speed_slider_label({}, o)}
          aria-valuetext={readout}
          className="block size-7 rounded-full border-2 border-accent bg-white shadow outline-offset-2"
          data-testid="speed-thumb"
        />
      </Slider.Root>
      <div role="group" aria-label={m.speed_stops_label({}, o)} className="flex flex-wrap gap-2">
        {SPEED_STOPS.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={s.gap === gap}
            onClick={() => onChange(s.gap)}
            className="rounded-full border border-slate-300 px-3 py-1.5 text-sm aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-white"
            data-testid={`stop-${s.id}`}
          >
            {stopLabel(s.id, s.gap, locale)}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
