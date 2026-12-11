import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";

/** Real-world evidence of time dilation, each with its source (product spec § Fun facts). */
const FACTS = [
  { id: "iss", source: "https://en.wikipedia.org/wiki/Time_dilation" },
  { id: "muons", source: "https://en.wikipedia.org/wiki/Time_dilation_of_moving_particles" },
] as const;

export default function FunFacts({ locale }: { locale: Locale }) {
  const o = { locale };
  return (
    <section aria-labelledby="facts-heading" className="space-y-3" data-testid="fun-facts">
      <h2 id="facts-heading" className="text-lg font-semibold">
        {m.facts_heading({}, o)}
      </h2>
      <ul className="grid gap-3 sm:grid-cols-2">
        {FACTS.map((f) => (
          <li key={f.id} className="space-y-2 rounded-lg border border-slate-300 p-4" data-testid={`fact-${f.id}`}>
            <p>{f.id === "iss" ? m.fact_iss({}, o) : m.fact_muons({}, o)}</p>
            <a href={f.source} className="text-sm text-accent underline dark:text-indigo-300">
              {f.id === "iss" ? m.fact_source_iss({}, o) : m.fact_source_muons({}, o)}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
