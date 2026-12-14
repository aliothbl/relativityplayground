import { RATES } from "../../lab/engine/clock";
import type { ClockControls } from "../../lab/engine/useSimClock";
import { formatNumber } from "../../lib/format";
import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";

const btn =
  "inline-flex items-center justify-center min-h-11 min-w-11 rounded-lg border border-slate-300 px-3 font-semibold dark:border-slate-600 focus-visible:outline-2 focus-visible:outline-accent";

/** Decorative icons (the buttons carry translated aria-labels). */
const ICONS = {
  restart: "M6 5h2v14H6zM20 5v14L9 12z",
  back: "M6 5h2v14H6zM18 5v14L9 12z",
  play: "M8 5v14l11-7z",
  pause: "M7 5h4v14H7zM13 5h4v14h-4z",
  forward: "M16 5h2v14h-2zM6 5v14l9-7z",
} as const;

function Icon({ d }: { d: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      aria-hidden="true"
      className="fill-current"
    >
      <path d={d} />
    </svg>
  );
}

/** Play/pause, frame step, restart and animation speed (0.1× to 2×) shared by every lab module. */
export default function LabControls({
  c,
  locale,
}: {
  c: ClockControls;
  locale: Locale;
}) {
  const o = { locale };
  return (
    <div
      role="group"
      aria-label={m.lab_controls_label({}, o)}
      className="mt-3 flex flex-wrap items-center gap-2"
      data-testid="lab-controls"
    >
      <button
        type="button"
        className={btn}
        onClick={c.restart}
        aria-label={m.lab_restart({}, o)}
        data-testid="lab-restart"
      >
        <Icon d={ICONS.restart} />
      </button>
      <button
        type="button"
        className={btn}
        onClick={() => c.step(-1)}
        aria-label={m.lab_step_back({}, o)}
        data-testid="lab-step-back"
      >
        <Icon d={ICONS.back} />
      </button>
      <button
        type="button"
        className={`${btn} bg-accent text-white`}
        onClick={c.toggle}
        aria-label={c.clock.playing ? m.lab_pause({}, o) : m.lab_play({}, o)}
        data-testid="lab-play"
        data-playing={c.clock.playing}
      >
        <Icon d={c.clock.playing ? ICONS.pause : ICONS.play} />
      </button>
      <button
        type="button"
        className={btn}
        onClick={() => c.step(1)}
        aria-label={m.lab_step_forward({}, o)}
        data-testid="lab-step-forward"
      >
        <Icon d={ICONS.forward} />
      </button>
      <label className="ml-auto flex items-center gap-2 text-sm">
        {m.lab_speed_label({}, o)}
        <select
          className="min-h-11 rounded border border-slate-300 bg-transparent px-2 dark:border-slate-600"
          value={c.clock.rate}
          onChange={(e) => c.setRate(Number(e.target.value))}
          data-testid="lab-rate"
        >
          {RATES.map((r) => (
            <option key={r} value={r} className="text-ink">
              {m.lab_rate({ rate: formatNumber(r, locale) }, o)}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
