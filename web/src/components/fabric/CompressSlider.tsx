import { Slider } from "radix-ui";
import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";
import { formatDistance } from "../../scenarios/fabric/labels";
import { collapsePosition, positionFromRadius, radiusFromPosition } from "../../scenarios/fabric/view";

const STEPS = 1000;

/**
 * Shrinks the radius at fixed mass (log scale, object radius → r_s). Past the tick at 9/8 r_s the
 * object is drawn as a black hole (view.bodyOf); dragging back re-inflates it.
 */
export default function CompressSlider({
  topKm,
  radiusKm,
  mass,
  collapsed,
  onChange,
  locale,
}: {
  topKm: number | null;
  radiusKm: number | null;
  mass: number;
  collapsed: boolean;
  onChange: (radiusKm: number) => void;
  locale: Locale;
}) {
  const o = { locale };
  if (topKm === null) {
    return (
      <p className="text-sm" data-testid="compress-disabled">
        {m.fabric_compress_disabled({}, o)}
      </p>
    );
  }
  const position = Math.round(positionFromRadius(radiusKm, topKm, mass) * STEPS);
  const tick = collapsePosition(topKm, mass);
  const radius = radiusKm === null ? 0 : radiusKm * 1000;
  const readout = collapsed ? m.fabric_compress_collapsed({}, o) : m.fabric_compress_value({ radius: formatDistance(radius, locale) }, o);
  return (
    <div className="space-y-2">
      <p className="font-medium">{m.fabric_compress_label({}, o)}</p>
      <div className="relative">
        <Slider.Root
          min={0}
          max={STEPS}
          step={1}
          value={[position]}
          onValueChange={([p]) => {
            if (p !== undefined) onChange(radiusFromPosition(p / STEPS, topKm, mass));
          }}
          className="relative flex h-8 touch-none select-none items-center"
          data-testid="compress-slider"
        >
          <Slider.Track className="relative h-2 grow rounded-full bg-slate-300">
            <Slider.Range className="absolute h-full rounded-full bg-accent" />
          </Slider.Track>
          <Slider.Thumb
            aria-label={m.fabric_compress_label({}, o)}
            aria-valuetext={readout}
            className="block size-7 rounded-full border-2 border-accent bg-white shadow outline-offset-2"
            data-testid="compress-thumb"
          />
        </Slider.Root>
        {/* Buchdahl's limit: past this tick no static star exists. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 h-8 w-0.5 bg-ink dark:bg-paper"
          style={{ left: `calc(${tick * 100}% + ${(0.5 - tick) * 28}px)` }}
          data-testid="compress-limit"
        />
      </div>
      <p className={collapsed ? "font-semibold" : "tabular-nums"} data-testid="compress-readout">
        {readout}
      </p>
    </div>
  );
}
