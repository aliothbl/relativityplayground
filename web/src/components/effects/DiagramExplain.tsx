import { Tabs } from "radix-ui";
import { formatNumber } from "../../lib/format";
import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";
import { type DiagramModel, years } from "../../scenarios/effects/diagram";
import { texText } from "../../scenarios/space-trip/explain";
import { loadKatex } from "../../scenarios/space-trip/katex";
import { LIGHT_YEAR, SPEED_OF_LIGHT } from "../../physics";
import Drawer from "../Drawer";
import MathSteps, { type MathStep } from "../space-trip/MathSteps";

const tab =
  "rounded-full border border-slate-300 px-3 py-1.5 text-sm data-[state=active]:border-accent data-[state=active]:bg-accent data-[state=active]:text-white";
const tt = (s: string) => `\\text{${texText(s)}}`;

/** Why? drawer for the Spacetime diagram: Simple (the card's numbers), Curious, Math (τ along each line). */
export default function DiagramExplain({
  model,
  earth,
  traveler,
  locale,
}: {
  model: DiagramModel;
  earth: string;
  traveler: string;
  locale: Locale;
}) {
  const o = { locale };
  const n = (v: number) =>
    tt(formatNumber(v, locale, { maximumSignificantDigits: 3 }));
  const T = n(years(model.earthS));
  const tau = n(years(model.travelerS));
  const d = n((model.distance * SPEED_OF_LIGHT) / LIGHT_YEAR);
  const half = n(years(model.earthS) / 2);
  const rows: MathStep[] = [
    {
      id: "formula",
      label: m.diagram_why_math_formula({}, o),
      tex: "\\tau = \\sqrt{t^2 - x^2}",
    },
    {
      id: "earth",
      label: m.diagram_why_math_earth({}, o),
      tex: `\\tau_{\\oplus} = \\sqrt{${T}^2 - 0^2} = ${T}`,
    },
    model.roundTrip
      ? {
          id: "traveler",
          label: m.diagram_why_math_round({}, o),
          tex: `\\tau = 2\\sqrt{${half}^2 - ${d}^2} = ${tau}`,
        }
      : {
          id: "traveler",
          label: m.diagram_why_math_one_way({}, o),
          tex: `\\tau = \\sqrt{${T}^2 - ${d}^2} = ${tau}`,
        },
  ];
  const curious = [
    [
      "proper",
      m.diagram_why_proper_heading({}, o),
      m.diagram_why_proper({}, o),
    ],
    [
      "straight",
      m.diagram_why_straight_heading({}, o),
      m.diagram_why_straight({}, o),
    ],
    ["turn", m.diagram_why_turn_heading({}, o), m.diagram_why_turn({}, o)],
  ] as const;
  const id = "diagram-why";

  return (
    <Drawer
      trigger={m.why_button({}, o)}
      title={m.diagram_why_title({}, o)}
      description={m.diagram_why_description({}, o)}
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
            {(model.roundTrip
              ? m.diagram_why_simple_round
              : m.diagram_why_simple_one_way)({ earth, traveler }, o)}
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
            intro={m.diagram_why_math_intro({}, o)}
            locale={locale}
          />
        </Tabs.Content>
      </Tabs.Root>
    </Drawer>
  );
}
