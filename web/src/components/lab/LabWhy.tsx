import { Tabs } from "radix-ui";
import { type ReactNode, useState } from "react";
import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";
import { loadKatex } from "../../scenarios/space-trip/katex";
import Drawer from "../Drawer";
import MathSteps, { type MathStep } from "../space-trip/MathSteps";

const tab =
  "rounded-full border border-slate-300 px-3 py-1.5 text-sm data-[state=active]:border-accent data-[state=active]:bg-accent data-[state=active]:text-white";

/**
 * The lab's "Why?" drawer (SPEC lab-engine): the app's drawer with its three depths. Simple and
 * Curious are the module's own content; Math reveals the derivation one step at a time (KaTeX,
 * lazy), so a teacher can build the formula in front of the class.
 */
export default function LabWhy({
  simple,
  curious,
  mathIntro,
  steps,
  locale,
}: {
  simple: ReactNode;
  curious: ReactNode;
  mathIntro: string;
  steps: readonly MathStep[];
  locale: Locale;
}) {
  const o = { locale };
  const [shown, setShown] = useState(1);
  return (
    <Drawer
      trigger={m.why_button({}, o)}
      title={m.why_title({}, o)}
      description={m.why_description({}, o)}
      close={m.why_close({}, o)}
      testId="why"
      onOpenChange={(open) => {
        if (open) loadKatex().catch(() => undefined);
      }}
    >
      <Tabs.Root defaultValue="simple" className="space-y-4">
        <Tabs.List aria-label={m.why_tabs_label({}, o)} className="flex gap-2">
          <Tabs.Trigger
            value="simple"
            className={tab}
            data-testid="why-tab-simple"
          >
            {m.why_tab_simple({}, o)}
          </Tabs.Trigger>
          <Tabs.Trigger
            value="curious"
            className={tab}
            data-testid="why-tab-curious"
          >
            {m.why_tab_curious({}, o)}
          </Tabs.Trigger>
          <Tabs.Trigger value="math" className={tab} data-testid="why-tab-math">
            {m.why_tab_math({}, o)}
          </Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="simple" data-testid="why-simple">
          {simple}
        </Tabs.Content>
        <Tabs.Content
          value="curious"
          className="space-y-4"
          data-testid="why-curious"
        >
          {curious}
        </Tabs.Content>
        <Tabs.Content
          value="math"
          className="space-y-3"
          data-testid="why-math"
          data-shown={shown}
        >
          <MathSteps
            rows={steps.slice(0, shown)}
            intro={mathIntro}
            locale={locale}
          />
          {shown < steps.length ? (
            <button
              type="button"
              className="min-h-11 rounded-lg border border-slate-300 px-3 font-semibold dark:border-slate-600"
              onClick={() => setShown((n) => n + 1)}
              data-testid="why-next-step"
            >
              {m.lab_why_next_step({ n: shown + 1, total: steps.length }, o)}
            </button>
          ) : (
            steps.length > 1 && (
              <button
                type="button"
                className="min-h-11 rounded-lg border border-slate-300 px-3 font-semibold dark:border-slate-600"
                onClick={() => setShown(1)}
                data-testid="why-replay-steps"
              >
                {m.lab_why_replay_steps({}, o)}
              </button>
            )
          )}
        </Tabs.Content>
      </Tabs.Root>
    </Drawer>
  );
}
