import { Tabs } from "radix-ui";
import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";
import {
  type ContractionView,
  contractionMath,
  rulerText,
} from "../../scenarios/effects/contraction";
import { formatDuration } from "../../scenarios/space-trip/duration";
import { formatGamma } from "../../scenarios/space-trip/explain";
import { loadKatex } from "../../scenarios/space-trip/katex";
import Drawer from "../Drawer";
import MathSteps, { type MathStep } from "../space-trip/MathSteps";

const tab =
  "rounded-full border border-slate-300 px-3 py-1.5 text-sm data-[state=active]:border-accent data-[state=active]:bg-accent data-[state=active]:text-white";

/** Why? drawer for the "Shorter trip" visual: Simple, Curious and Math, with the ruler's own numbers. */
export default function ContractionExplain({
  view,
  gap,
  gamma,
  destination,
  speed,
  locale,
}: {
  view: ContractionView;
  gap: number;
  gamma: number;
  destination: string;
  speed: string;
  locale: Locale;
}) {
  const o = { locale };
  const math = contractionMath(view, gap, locale);
  const rows: MathStep[] = [
    {
      id: "length",
      label: m.contraction_why_math_length({}, o),
      tex: math.length,
    },
    { id: "time", label: m.contraction_why_math_time({}, o), tex: math.time },
  ];
  const curious = [
    [
      "both",
      m.contraction_why_both_heading({}, o),
      m.contraction_why_both({}, o),
    ],
    [
      "direction",
      m.contraction_why_direction_heading({}, o),
      m.contraction_why_direction({}, o),
    ],
    [
      "photo",
      m.contraction_why_photo_heading({}, o),
      m.contraction_why_photo({}, o),
    ],
  ] as const;
  const id = "contraction-why";

  return (
    <Drawer
      trigger={m.why_button({}, o)}
      title={m.contraction_why_title({}, o)}
      description={m.contraction_why_description({}, o)}
      close={m.why_close({}, o)}
      testId={id}
      onOpenChange={(open) => {
        if (open) loadKatex().catch(() => undefined);
      }}
    >
      <Tabs.Root defaultValue="simple" className="space-y-4">
        <Tabs.List aria-label={m.why_tabs_label({}, o)} className="flex gap-2">
          <Tabs.Trigger
            value="simple"
            className={tab}
            data-testid={`${id}-tab-simple`}
          >
            {m.why_tab_simple({}, o)}
          </Tabs.Trigger>
          <Tabs.Trigger
            value="curious"
            className={tab}
            data-testid={`${id}-tab-curious`}
          >
            {m.why_tab_curious({}, o)}
          </Tabs.Trigger>
          <Tabs.Trigger
            value="math"
            className={tab}
            data-testid={`${id}-tab-math`}
          >
            {m.why_tab_math({}, o)}
          </Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="simple" data-testid={`${id}-simple`}>
          <p>
            {m.contraction_why_simple(
              {
                speed,
                gamma: formatGamma(gamma, locale),
                rest: rulerText(view.restM, locale),
                destination,
                contracted: rulerText(view.contractedM, locale),
                time: formatDuration(view.oneWayS, locale),
              },
              o,
            )}
          </p>
        </Tabs.Content>
        <Tabs.Content
          value="curious"
          className="space-y-4"
          data-testid={`${id}-curious`}
        >
          {curious.map(([key, heading, text]) => (
            <section key={key} className="space-y-2">
              <h3 className="font-semibold">{heading}</h3>
              <p>{text}</p>
            </section>
          ))}
        </Tabs.Content>
        <Tabs.Content value="math">
          <MathSteps
            rows={rows}
            intro={m.contraction_why_math_intro({}, o)}
            locale={locale}
          />
        </Tabs.Content>
      </Tabs.Root>
    </Drawer>
  );
}
