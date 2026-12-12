import { useEffect, useRef, useState } from "react";
import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";
import type { GravityResult } from "../../scenarios/gravity/compute";
import { formatSpan } from "../../scenarios/gravity/labels";
import { handAngle, LAUNCH_SECONDS } from "../../scenarios/space-trip/launch";
import Clock from "../space-trip/Clock";

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Two clocks, "You, there" and "Far away", run through the stay. Presentation only (the
 * results card is always visible). Motion loads on the first launch (P-6); reduced motion,
 * a failed chunk load or a superseded launch all land on the end state.
 */
export default function GravityLaunch({ result, locale }: { result: GravityResult; locale: Locale }) {
  const o = { locale };
  const [progress, setProgress] = useState(0);
  const [launched, setLaunched] = useState(false);
  const [running, setRunning] = useState(false);
  const controls = useRef<{ stop: () => void } | undefined>(undefined);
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
      if (id === run.current) finish();
    }
  }

  const you = formatSpan(progress * result.youS, locale);
  const far = formatSpan(progress * result.farS, locale);
  const youName = m.gravity_clock_you({}, o);
  const farName = m.gravity_clock_far({}, o);

  return (
    <section aria-labelledby="gravity-launch-heading" className="space-y-3" data-testid="gravity-launch">
      <h2 id="gravity-launch-heading" className="text-lg font-semibold">
        {m.gravity_launch_heading({}, o)}
      </h2>
      <div className="flex justify-around" aria-busy={running} data-testid="gravity-clocks">
        <Clock
          label={youName}
          time={you}
          angle={handAngle(progress, result.rate)}
          ariaLabel={m.clock_label({ who: youName, time: you }, o)}
          testId="clock-you"
        />
        <Clock
          label={farName}
          time={far}
          angle={handAngle(progress, 1)}
          ariaLabel={m.clock_label({ who: farName, time: far }, o)}
          testId="clock-far"
        />
      </div>
      <button
        type="button"
        onClick={() => void launch()}
        className="w-full rounded-full bg-accent px-4 py-3 font-semibold text-white"
        data-testid="gravity-launch-button"
      >
        {launched ? m.launch_again({}, o) : m.launch_button({}, o)}
      </button>
    </section>
  );
}
