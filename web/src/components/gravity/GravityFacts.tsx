import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";

/** Real-world evidence that gravity slows clocks, each with its source. */
export default function GravityFacts({ locale }: { locale: Locale }) {
  const o = { locale };
  const facts = [
    {
      id: "gps",
      text: m.gravity_fact_gps({}, o),
      source: m.gravity_fact_gps_source({}, o),
      href: "https://en.wikipedia.org/wiki/Error_analysis_for_the_Global_Positioning_System",
    },
    {
      id: "stairs",
      text: m.gravity_fact_stairs({}, o),
      source: m.gravity_fact_stairs_source({}, o),
      href: "https://www.nist.gov/news-events/news/2010/09/nist-pair-aluminum-atomic-clocks-reveal-einsteins-relativity-personal-scale",
    },
  ];
  return (
    <section aria-labelledby="gravity-facts-heading" className="space-y-3" data-testid="gravity-facts">
      <h2 id="gravity-facts-heading" className="text-lg font-semibold">
        {m.gravity_facts_heading({}, o)}
      </h2>
      <ul className="grid gap-3 sm:grid-cols-2">
        {facts.map((f) => (
          <li key={f.id} className="space-y-2 rounded-lg border border-slate-300 p-4" data-testid={`gravity-fact-${f.id}`}>
            <p>{f.text}</p>
            <a href={f.href} className="text-sm text-accent underline dark:text-indigo-300">
              {f.source}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
