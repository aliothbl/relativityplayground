import { useEffect, useRef, useState } from "react";
import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";
import type { ScenarioState } from "../../scenarios/space-trip/state";
import {
  TOUR_SCENARIOS,
  TOUR_STEP_IDS,
  type TourStepId,
  readTourDone,
  writeTourDone,
} from "../../scenarios/space-trip/tour";

const button = "rounded-full border border-slate-300 px-3 py-1.5 text-sm";
const primary = "rounded-full bg-accent px-3 py-1.5 text-sm font-semibold text-white";

const storage = (): Storage | undefined => (typeof window === "undefined" ? undefined : window.localStorage);

function stepText(id: TourStepId, locale: Locale): string {
  const o = { locale };
  switch (id) {
    case "mars":
      return m.tour_mars({}, o);
    case "proxima-half":
      return m.tour_proxima_half({}, o);
    case "proxima-99":
      return m.tour_proxima_99({}, o);
    case "twins":
      return m.tour_twins({}, o);
    case "your-turn":
      return m.tour_your_turn({}, o);
  }
}

/** "Start here" tour: offered on a first visit, 5 steps that drive the scenario, dismissal kept in localStorage (P-5). */
export default function Tour({ onScenario, locale }: { onScenario: (s: ScenarioState) => void; locale: Locale }) {
  const o = { locale };
  // Read storage after hydration so server and client markup match; nothing shows until then.
  const [done, setDone] = useState<boolean | null>(null);
  const [step, setStep] = useState<number | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => setDone(readTourDone(storage())), []);
  useEffect(() => {
    if (step !== null) headingRef.current?.focus();
  }, [step]);

  const go = (i: number) => {
    const scenario = TOUR_SCENARIOS[TOUR_STEP_IDS[i]!];
    if (scenario) onScenario(scenario);
    setStep(i);
  };
  const end = () => {
    writeTourDone(storage());
    setDone(true);
    setStep(null);
  };

  if (done === null) return null;

  if (step === null) {
    if (done) {
      return (
        <button type="button" className={button} onClick={() => go(0)} data-testid="tour-restart">
          {m.tour_start({}, o)}
        </button>
      );
    }
    return (
      <div className="flex flex-wrap items-center gap-3 rounded-lg border border-accent p-4" data-testid="tour-offer">
        <p className="flex-1 basis-60">{m.tour_offer({}, o)}</p>
        <button type="button" className={primary} onClick={() => go(0)} data-testid="tour-start">
          {m.tour_start({}, o)}
        </button>
        <button type="button" className={button} onClick={end} data-testid="tour-dismiss">
          {m.tour_dismiss({}, o)}
        </button>
      </div>
    );
  }

  const id = TOUR_STEP_IDS[step]!;
  const last = step === TOUR_STEP_IDS.length - 1;
  return (
    <section
      aria-labelledby="tour-heading"
      className="space-y-3 rounded-lg border border-accent p-4"
      data-testid="tour"
      data-step={id}
    >
      <div className="flex items-center justify-between gap-3">
        <h2 id="tour-heading" ref={headingRef} tabIndex={-1} className="font-semibold">
          {m.tour_heading({}, o)}{" "}
          <span className="font-normal" data-testid="tour-progress">
            {m.tour_progress({ step: String(step + 1), total: String(TOUR_STEP_IDS.length) }, o)}
          </span>
        </h2>
        <button type="button" className={button} onClick={end} data-testid="tour-close">
          {m.tour_close({}, o)}
        </button>
      </div>
      <p data-testid="tour-text">{stepText(id, locale)}</p>
      <div className="flex gap-2">
        {step > 0 && (
          <button type="button" className={button} onClick={() => go(step - 1)} data-testid="tour-back">
            {m.tour_back({}, o)}
          </button>
        )}
        {last ? (
          <button type="button" className={primary} onClick={end} data-testid="tour-finish">
            {m.tour_finish({}, o)}
          </button>
        ) : (
          <button type="button" className={primary} onClick={() => go(step + 1)} data-testid="tour-next">
            {m.tour_next({}, o)}
          </button>
        )}
      </div>
    </section>
  );
}
