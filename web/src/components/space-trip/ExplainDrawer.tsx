import { Dialog, Tabs } from "radix-ui";
import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";
import type { TripResult } from "../../scenarios/space-trip/compute";
import { distanceParts, mathSteps, mathValues } from "../../scenarios/space-trip/explain";
import { loadKatex } from "../../scenarios/space-trip/katex";
import LightClock from "./LightClock";
import MathSteps from "./MathSteps";

const tab =
  "rounded-full border border-slate-300 px-3 py-1.5 text-sm data-[state=active]:border-accent data-[state=active]:bg-accent data-[state=active]:text-white";

/**
 * The Why? drawer (Radix Dialog: focus trap, Esc closes) with Simple, Curious and Math depths.
 * Every number comes from the same TripResult as the results card (invariant).
 */
export default function ExplainDrawer({
  result,
  gap,
  roundTrip,
  speed,
  locale,
}: {
  result: TripResult;
  gap: number;
  roundTrip: boolean;
  speed: string;
  locale: Locale;
}) {
  const o = { locale };
  const d = distanceParts(result.distanceM, locale);
  const distance = d.unit === "ly" ? m.distance_ly({ value: d.value }, o) : m.distance_km({ value: d.value }, o);
  const values = mathValues(result, gap, distance, locale);

  return (
    <Dialog.Root
      onOpenChange={(open) => {
        // Start fetching KaTeX as the drawer opens; a failure is handled by the Math tab.
        if (open) loadKatex().catch(() => undefined);
      }}
    >
      <Dialog.Trigger
        className="rounded-full border border-accent px-4 py-1.5 font-semibold text-accent dark:border-indigo-300 dark:text-indigo-300"
        data-testid="why-button"
      >
        {m.why_button({}, o)}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50" />
        <Dialog.Content
          className="fixed inset-x-0 bottom-0 max-h-[85dvh] space-y-4 overflow-y-auto rounded-t-2xl bg-paper p-5 text-ink shadow-xl sm:inset-x-auto sm:top-0 sm:right-0 sm:bottom-0 sm:max-h-none sm:w-[28rem] sm:rounded-none dark:bg-ink dark:text-paper"
          data-testid="why-drawer"
        >
          <div className="flex items-start justify-between gap-4">
            <Dialog.Title className="text-lg font-semibold">{m.why_title({}, o)}</Dialog.Title>
            <Dialog.Close className="rounded border border-slate-300 px-2 py-1 text-sm" data-testid="why-close">
              {m.why_close({}, o)}
            </Dialog.Close>
          </div>
          <Dialog.Description className="text-sm">{m.why_description({}, o)}</Dialog.Description>
          <Tabs.Root defaultValue="simple" className="space-y-4">
            <Tabs.List aria-label={m.why_tabs_label({}, o)} className="flex gap-2">
              <Tabs.Trigger value="simple" className={tab} data-testid="why-tab-simple">
                {m.why_tab_simple({}, o)}
              </Tabs.Trigger>
              <Tabs.Trigger value="curious" className={tab} data-testid="why-tab-curious">
                {m.why_tab_curious({}, o)}
              </Tabs.Trigger>
              <Tabs.Trigger value="math" className={tab} data-testid="why-tab-math">
                {m.why_tab_math({}, o)}
              </Tabs.Trigger>
            </Tabs.List>
            <Tabs.Content value="simple" data-testid="why-simple">
              <p>
                {m.why_simple(
                  { speed, gamma: values.gamma, earth: values.earth, traveler: values.traveler },
                  o,
                )}
              </p>
            </Tabs.Content>
            <Tabs.Content value="curious" className="space-y-4" data-testid="why-curious">
              <section className="space-y-2">
                <h3 className="font-semibold">{m.why_curious_clock_heading({}, o)}</h3>
                <LightClock locale={locale} />
                <p>{m.why_curious_clock({}, o)}</p>
              </section>
              <section className="space-y-2">
                <h3 className="font-semibold">{m.why_curious_feel_heading({}, o)}</h3>
                <p>{m.why_curious_feel({}, o)}</p>
              </section>
              <section className="space-y-2">
                <h3 className="font-semibold">{m.why_curious_assumption_heading({}, o)}</h3>
                <p>{m.why_curious_assumption({}, o)}</p>
              </section>
            </Tabs.Content>
            <Tabs.Content value="math">
              <MathSteps steps={mathSteps(values, roundTrip)} locale={locale} />
            </Tabs.Content>
          </Tabs.Root>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
