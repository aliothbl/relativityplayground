import { formatNumber } from "../../lib/format";
import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";
import Avatar from "./Avatar";

/** Completed years, as people state their age. */
const wholeYears = (age: number, locale: Locale): string =>
  formatNumber(Math.floor(age), locale, { maximumFractionDigits: 0 });

/** Ages on arrival home after a round trip, with aged avatars (product spec § Twin mode). */
export default function TwinAges({ ages, locale }: { ages: { traveler: number; twin: number }; locale: Locale }) {
  const o = { locale };
  const traveler = wholeYears(ages.traveler, locale);
  const twin = wholeYears(ages.twin, locale);
  return (
    <section className="space-y-3" data-testid="twin-ages">
      <h3 className="font-semibold">{m.twin_heading({}, o)}</h3>
      <p data-testid="twin-summary">{m.twin_summary({ traveler, twin }, o)}</p>
      <div className="flex gap-6">
        <figure className="flex flex-col items-center gap-1 text-center text-sm">
          <Avatar
            age={ages.traveler}
            label={m.avatar_label({ who: m.twin_you({}, o), age: traveler }, o)}
            testId="avatar-traveler"
          />
          <figcaption aria-hidden="true">{m.twin_you({}, o)}</figcaption>
        </figure>
        <figure className="flex flex-col items-center gap-1 text-center text-sm">
          <Avatar
            age={ages.twin}
            label={m.avatar_label({ who: m.twin_sibling({}, o), age: twin }, o)}
            testId="avatar-twin"
          />
          <figcaption aria-hidden="true">{m.twin_sibling({}, o)}</figcaption>
        </figure>
      </div>
    </section>
  );
}
