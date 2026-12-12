import { Tabs } from "radix-ui";
import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";
import type { Shift } from "../../scenarios/effects/doppler";
import { SUN_PEAK_NM } from "../../scenarios/effects/doppler";
import { formatBeta, texText } from "../../scenarios/space-trip/explain";
import { loadKatex } from "../../scenarios/space-trip/katex";
import Drawer from "../Drawer";
import MathSteps, { type MathStep } from "../space-trip/MathSteps";
import { nmText } from "./dopplerText";

const tab =
  "rounded-full border border-slate-300 px-3 py-1.5 text-sm data-[state=active]:border-accent data-[state=active]:bg-accent data-[state=active]:text-white";
const tt = (s: string) => `\\text{${texText(s)}}`;

/** Why? drawer for the Colors visual: Simple, Curious and Math, with the bar's own numbers. */
export default function DopplerExplain({
  ahead,
  behind,
  gap,
  speed,
  locale,
}: {
  ahead: Shift;
  behind: Shift;
  gap: number;
  speed: string;
  locale: Locale;
}) {
  const o = { locale };
  const beta = tt(formatBeta(gap, locale));
  const rest = tt(nmText(SUN_PEAK_NM, locale));
  const rows: MathStep[] = [
    {
      id: "ahead",
      label: m.doppler_why_math_ahead({}, o),
      tex: `\\lambda = \\lambda_0\\sqrt{\\frac{1-\\beta}{1+\\beta}} = ${rest}\\sqrt{\\frac{1-${beta}}{1+${beta}}} = ${tt(nmText(ahead.nm, locale))}`,
    },
    {
      id: "behind",
      label: m.doppler_why_math_behind({}, o),
      tex: `\\lambda = \\lambda_0\\sqrt{\\frac{1+\\beta}{1-\\beta}} = ${rest}\\sqrt{\\frac{1+${beta}}{1-${beta}}} = ${tt(nmText(behind.nm, locale))}`,
    },
  ];
  const curious = [
    [
      "squeeze",
      m.doppler_why_squeeze_heading({}, o),
      m.doppler_why_squeeze({}, o),
    ],
    [
      "vanish",
      m.doppler_why_vanish_heading({}, o),
      m.doppler_why_vanish({}, o),
    ],
    ["seen", m.doppler_why_seen_heading({}, o), m.doppler_why_seen({}, o)],
  ] as const;
  const id = "doppler-why";

  return (
    <Drawer
      trigger={m.why_button({}, o)}
      title={m.doppler_why_title({}, o)}
      description={m.doppler_why_description({}, o)}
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
            {m.doppler_why_simple(
              {
                speed,
                ahead: nmText(ahead.nm, locale),
                behind: nmText(behind.nm, locale),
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
            intro={m.doppler_why_math_intro({}, o)}
            locale={locale}
          />
        </Tabs.Content>
      </Tabs.Root>
    </Drawer>
  );
}
