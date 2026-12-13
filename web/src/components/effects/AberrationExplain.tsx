import { Tabs } from "radix-ui";
import { formatNumber } from "../../lib/format";
import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";
import { aberrationAngle } from "../../physics";
import { formatBeta, texText } from "../../scenarios/space-trip/explain";
import { loadKatex } from "../../scenarios/space-trip/katex";
import Drawer from "../Drawer";
import MathSteps, { type MathStep } from "../space-trip/MathSteps";

const tab =
  "rounded-full border border-slate-300 px-3 py-1.5 text-sm data-[state=active]:border-accent data-[state=active]:bg-accent data-[state=active]:text-white";
const tt = (s: string) => `\\text{${texText(s)}}`;
const DEG = Math.PI / 180;

/** Why? drawer for the Stars visual: Simple (the readout's numbers), Curious, Math (two example stars). */
export default function AberrationExplain({
  count,
  total,
  rest,
  gap,
  speed,
  locale,
}: {
  count: number;
  total: number;
  rest: number;
  gap: number;
  speed: string;
  locale: Locale;
}) {
  const o = { locale };
  const n = (x: number) => formatNumber(x, locale);
  const beta = tt(formatBeta(gap, locale));
  const deg = (rad: number) =>
    tt(`${formatNumber(rad / DEG, locale, { maximumFractionDigits: 1 })}°`);
  const example = (restDeg: number) => {
    const cos = formatNumber(Math.cos(restDeg * DEG), locale, {
      maximumFractionDigits: 3,
    });
    return `\\theta = ${restDeg}^\\circ:\\quad \\cos\\theta' = \\frac{${tt(cos)} + ${beta}}{1 + ${beta}\\cdot${tt(cos)}} \\;\\Rightarrow\\; \\theta' = ${deg(aberrationAngle(restDeg * DEG, { gap }))}`;
  };
  const rows: MathStep[] = [
    {
      id: "formula",
      label: m.aberration_why_math_formula({}, o),
      tex: "\\cos\\theta' = \\frac{\\cos\\theta + \\beta}{1 + \\beta\\cos\\theta}",
    },
    { id: "side", label: m.aberration_why_math_side({}, o), tex: example(90) },
    {
      id: "behind",
      label: m.aberration_why_math_behind({}, o),
      tex: example(150),
    },
  ];
  const curious = [
    [
      "rain",
      m.aberration_why_rain_heading({}, o),
      m.aberration_why_rain({}, o),
    ],
    [
      "real",
      m.aberration_why_real_heading({}, o),
      m.aberration_why_real({}, o),
    ],
    [
      "history",
      m.aberration_why_history_heading({}, o),
      m.aberration_why_history({}, o),
    ],
  ] as const;
  const id = "aberration-why";

  return (
    <Drawer
      trigger={m.why_button({}, o)}
      title={m.aberration_why_title({}, o)}
      description={m.aberration_why_description({}, o)}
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
            {m.aberration_why_simple(
              { speed, count: n(count), total: n(total), rest: n(rest) },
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
            intro={m.aberration_why_math_intro({}, o)}
            locale={locale}
          />
        </Tabs.Content>
      </Tabs.Root>
    </Drawer>
  );
}
