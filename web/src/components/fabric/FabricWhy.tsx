import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";
import Drawer from "../Drawer";

/** "What am I looking at?": the real shape, the rubber-sheet caveat, the Analogy view, honest scale, Buchdahl's limit. */
export default function FabricWhy({ locale }: { locale: Locale }) {
  const o = { locale };
  const sections = [
    [m.fabric_why_shape_heading({}, o), m.fabric_why_shape({}, o)],
    [m.fabric_why_sheet_heading({}, o), m.fabric_why_sheet({}, o)],
    [m.fabric_why_analogy_heading({}, o), m.fabric_why_analogy({}, o)],
    [m.fabric_why_light_heading({}, o), m.fabric_why_light({}, o)],
    [m.fabric_why_scale_heading({}, o), m.fabric_why_scale({}, o)],
    [m.fabric_why_collapse_heading({}, o), m.fabric_why_collapse({}, o)],
  ] as const;
  return (
    <Drawer
      trigger={m.why_button({}, o)}
      title={m.fabric_why_title({}, o)}
      description={m.fabric_why_description({}, o)}
      close={m.why_close({}, o)}
      testId="fabric-why"
    >
      {sections.map(([heading, text]) => (
        <section key={heading} className="space-y-2">
          <h3 className="font-semibold">{heading}</h3>
          <p>{text}</p>
        </section>
      ))}
    </Drawer>
  );
}
