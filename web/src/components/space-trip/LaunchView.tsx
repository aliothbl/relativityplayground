import { useEffect, useRef, useState } from "react";
import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";
import type { TripResult } from "../../scenarios/space-trip/compute";
import { formatDuration } from "../../scenarios/space-trip/duration";
import { LAUNCH_SECONDS, handAngle, shipHeading, shipPosition } from "../../scenarios/space-trip/launch";
import Clock from "./Clock";

const TRACK = { from: 24, to: 296 };

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Launch: the ship crosses the track while the Earth and traveler clocks run together.
 * Presentation only — results are computed eagerly and stay visible; inputs stay live during
 * the animation. Motion loads on the first launch (P-6); reduced motion jumps to the end.
 */
export default function LaunchView({
  result,
  roundTrip,
  destination,
  locale,
}: {
  result: TripResult;
  roundTrip: boolean;
  destination: string;
  locale: Locale;
}) {
  const o = { locale };
  const [progress, setProgress] = useState(0);
  const [launched, setLaunched] = useState(false);
  const [running, setRunning] = useState(false);
  const controls = useRef<{ stop: () => void } | undefined>(undefined);
  // Only the latest Launch may animate: a double tap while Motion loads, or an unmount,
  // invalidates earlier runs (review 5.0 M-1).
  const run = useRef(0);

  useEffect(
    () => () => {
      run.current += 1;
      controls.current?.stop();
    },
    [],
  );

  function finish() {
    setProgress(1);
    setRunning(false);
  }

  async function launch() {
    const id = ++run.current;
    controls.current?.stop();
    controls.current = undefined;
    setLaunched(true);
    if (prefersReducedMotion()) {
      finish();
      return;
    }
    setProgress(0);
    setRunning(true);
    try {
      const { animate } = await import("motion");
      if (id !== run.current) return;
      controls.current = animate(0, 1, {
        duration: LAUNCH_SECONDS,
        ease: "easeInOut",
        onUpdate: setProgress,
        onComplete: () => setRunning(false),
      });
    } catch {
      // The animation chunk failed to load (offline, stale deploy): show the end state, as with reduced motion (review 5.0 H-1).
      if (id === run.current) finish();
    }
  }

  const earth = formatDuration(progress * result.earthS, locale);
  const traveler = formatDuration(progress * result.travelerS, locale);
  const heading = shipHeading(progress, roundTrip);
  const shipX = TRACK.from + shipPosition(progress, roundTrip) * (TRACK.to - TRACK.from);
  const earthName = m.clock_earth({}, o);
  const travelerName = m.clock_traveler({}, o);

  return (
    <section aria-labelledby="launch-heading" className="space-y-3" data-testid="launch">
      <h2 id="launch-heading" className="text-lg font-semibold">
        {m.launch_heading({}, o)}
      </h2>
      <svg
        viewBox="0 0 320 48"
        className="w-full"
        role="img"
        aria-label={m.launch_track_label({ destination }, o)}
        data-testid="launch-track"
      >
        <line x1={TRACK.from} y1="24" x2={TRACK.to} y2="24" className="stroke-slate-400" strokeDasharray="4 4" />
        <circle cx={TRACK.from} cy="24" r="10" className="fill-sky-500" />
        <circle cx={TRACK.to} cy="24" r="8" className="fill-amber-400" />
        <polygon
          points="-9,-6 9,0 -9,6"
          transform={`translate(${shipX} 24) scale(${heading} 1)`}
          className="fill-accent"
          data-testid="launch-ship"
          data-progress={progress}
          data-heading={heading}
        />
      </svg>
      <div className="flex justify-around" aria-busy={running} data-testid="launch-clocks">
        <Clock
          label={earthName}
          time={earth}
          angle={handAngle(progress, 1)}
          ariaLabel={m.clock_label({ who: earthName, time: earth }, o)}
          testId="clock-earth"
        />
        <Clock
          label={travelerName}
          time={traveler}
          angle={handAngle(progress, 1 / result.gamma)}
          ariaLabel={m.clock_label({ who: travelerName, time: traveler }, o)}
          testId="clock-traveler"
        />
      </div>
      <button
        type="button"
        onClick={() => void launch()}
        className="w-full rounded-full bg-accent px-4 py-3 font-semibold text-white"
        data-testid="launch-button"
      >
        {launched ? m.launch_again({}, o) : m.launch_button({}, o)}
      </button>
    </section>
  );
}
