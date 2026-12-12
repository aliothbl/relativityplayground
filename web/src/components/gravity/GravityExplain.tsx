import { Tabs } from "radix-ui";
import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";
import type { GravityResult } from "../../scenarios/gravity/compute";
import { gravityMath } from "../../scenarios/gravity/explain";
import { formatRate, formatSpan } from "../../scenarios/gravity/labels";
import { loadKatex } from "../../scenarios/space-trip/katex";
import Drawer from "../Drawer";
import MathSteps, { type MathStep } from "../space-trip/MathSteps";

const tab =
  "rounded-full border border-slate-300 px-3 py-1.5 text-sm data-[state=active]:border-accent data-[state=active]:bg-accent data-[state=active]:text-white";

/**
 * Gravity Clocks Why? drawer (shared Drawer: focus trap, Esc closes, focus returns) with Simple,
 * Curious and Math depths. Every number comes from the same result and formatters as the card.
 */
export default function GravityExplain({
  result,
  place,
  bhDistance,
  locale,
}: {
  result: GravityResult;
  place: string;
  bhDistance: number;
  locale: Locale;
}) {
  const o = { locale };
  const rate = formatRate(result.rate, result.deficit, locale);
  const math = gravityMath(result, bhDistance, locale);
  const rows: MathStep[] = [
    { id: "rate", label: m.gravity_why_math_rate({}, o), tex: math.rate },
    ...(math.weak ? [{ id: "weak", label: m.gravity_why_math_weak({}, o), tex: math.weak }] : []),
    { id: "far", label: m.gravity_why_math_far({}, o), tex: math.far },
  ];
  const curious = [
    ["deeper", m.gravity_why_deeper_heading({}, o), m.gravity_why_deeper({}, o)],
    ["feel", m.gravity_why_feel_heading({}, o), m.gravity_why_feel({}, o)],
    ["compete", m.gravity_why_compete_heading({}, o), m.gravity_why_compete({}, o)],
    ...(result.place === "black-hole"
      ? [["horizon", m.gravity_why_horizon_heading({}, o), m.gravity_why_horizon({}, o)] as const]
      : []),
  ] as const;

  return (
    <Drawer
      trigger={m.why_button({}, o)}
      title={m.gravity_why_title({}, o)}
      description={m.gravity_why_description({}, o)}
      close={m.why_close({}, o)}
      testId="why"
      onOpenChange={(open) => {
        if (open) loadKatex().catch(() => undefined);
      }}
    >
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
            {m.gravity_why_simple(
              { place, you: formatSpan(result.youS, locale), far: formatSpan(result.farS, locale), rate },
              o,
            )}
          </p>
        </Tabs.Content>
        <Tabs.Content value="curious" className="space-y-4" data-testid="why-curious">
          {curious.map(([id, heading, text]) => (
            <section key={id} className="space-y-2" data-testid={`why-curious-${id}`}>
              <h3 className="font-semibold">{heading}</h3>
              <p>{text}</p>
            </section>
          ))}
        </Tabs.Content>
        <Tabs.Content value="math">
          <MathSteps rows={rows} intro={m.gravity_why_math_intro({}, o)} locale={locale} />
        </Tabs.Content>
      </Tabs.Root>
    </Drawer>
  );
}
