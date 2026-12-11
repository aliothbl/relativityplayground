import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";

const mirror = "stroke-slate-500 dark:stroke-slate-300";
const pulse = "stroke-accent dark:stroke-indigo-300";

/** Light-clock diagram: the same tick is a straight bounce at rest and a longer zig-zag in motion. */
export default function LightClock({ locale }: { locale: Locale }) {
  const o = { locale };
  return (
    <figure className="space-y-1" data-testid="light-clock">
      <svg viewBox="0 0 320 140" role="img" aria-label={m.light_clock_label({}, o)} className="w-full max-w-sm">
        <defs>
          <marker id="lc-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 0 L10 5 L0 10 z" className="fill-accent dark:fill-indigo-300" />
          </marker>
        </defs>
        {/* At rest: mirrors and a vertical bounce. */}
        <line x1="30" y1="20" x2="90" y2="20" strokeWidth="4" className={mirror} />
        <line x1="30" y1="110" x2="90" y2="110" strokeWidth="4" className={mirror} />
        <line x1="55" y1="108" x2="55" y2="26" strokeWidth="2" markerEnd="url(#lc-arrow)" className={pulse} />
        <line x1="65" y1="22" x2="65" y2="104" strokeWidth="2" markerEnd="url(#lc-arrow)" className={pulse} />
        <text x="60" y="134" textAnchor="middle" className="fill-current text-[12px]">
          {m.light_clock_rest({}, o)}
        </text>
        {/* Moving: the mirrors slide right while the pulse is in flight, so its path slants. */}
        <line x1="130" y1="20" x2="300" y2="20" strokeWidth="4" className={mirror} strokeDasharray="40 25" />
        <line x1="130" y1="110" x2="300" y2="110" strokeWidth="4" className={mirror} strokeDasharray="40 25" />
        <line x1="150" y1="108" x2="211" y2="26" strokeWidth="2" markerEnd="url(#lc-arrow)" className={pulse} />
        <line x1="215" y1="22" x2="276" y2="104" strokeWidth="2" markerEnd="url(#lc-arrow)" className={pulse} />
        <text x="215" y="134" textAnchor="middle" className="fill-current text-[12px]">
          {m.light_clock_moving({}, o)}
        </text>
      </svg>
    </figure>
  );
}
