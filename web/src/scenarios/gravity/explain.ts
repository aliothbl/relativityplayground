/**
 * Why? drawer content for Gravity Clocks (SPEC gravity-explain). The Math tab substitutes the
 * card's own numbers through the card's formatters (formatRate, formatSpan), so both agree.
 */
import { formatNumber } from "../../lib/format";
import type { Locale } from "../../lib/locales";
import { circularOrbitSpeed, schwarzschildRadius, weakFieldTerms } from "../../physics";
import { texText } from "../space-trip/explain";
import type { GravityResult } from "./compute";
import { formatRate, formatSpan } from "./labels";
import { PLACES } from "./presets";

const t = (s: string) => `\\text{${texText(s)}}`;

/** A positive number in TeX, 3 significant digits; scientific (a × 10^n) below 0.001. */
export function texNumber(x: number, locale: Locale): string {
  if (x >= 1e-3) return t(formatNumber(x, locale, { maximumSignificantDigits: 3 }));
  const exp = Math.floor(Math.log10(x));
  let mant = x / 10 ** exp;
  let e = exp;
  if (Number(mant.toPrecision(3)) >= 10) {
    mant /= 10;
    e += 1;
  }
  return `${t(formatNumber(mant, locale, { maximumSignificantDigits: 3 }))} \\times 10^{${e}}`;
}

const aligned = (lhs: string, ...rhs: string[]): string =>
  `\\begin{aligned} ${lhs} ${rhs.map((r) => `&= ${r}`).join(" \\\\ ")} \\end{aligned}`;

export interface GravityMath {
  /** The clock-rate equation, symbolic then substituted, ending on the card's rate. */
  rate: string;
  /** Orbits only: the weak-field split into gravity and speed. */
  weak?: string;
  /** Far-away time from your time, ending on the card's values. */
  far: string;
}

/** The ratio x inside the square root: r_s/r at rest, 3r_s/(2r) on an orbit. */
export function rateArgument(result: GravityResult, bhDistance: number): number {
  const p = PLACES[result.place];
  if (p.kind === "hole") return 1 / bhDistance;
  const rs = schwarzschildRadius(p.mass);
  return p.kind === "orbit" ? (1.5 * rs) / p.r : rs / p.r;
}

export function gravityMath(result: GravityResult, bhDistance: number, locale: Locale): GravityMath {
  const p = PLACES[result.place];
  const rate = t(formatRate(result.rate, result.deficit, locale));
  const x = texNumber(rateArgument(result, bhDistance), locale);
  const dtdt = "\\frac{d\\tau}{dt}";
  const math: GravityMath = {
    rate:
      p.kind === "orbit"
        ? aligned(dtdt, "\\sqrt{1 - \\frac{3 r_s}{2 r}}", `\\sqrt{1 - ${x}}`, rate)
        : aligned(dtdt, "\\sqrt{1 - \\frac{r_s}{r}}", `\\sqrt{1 - ${x}}`, rate),
    far: aligned(
      "t_{\\text{far}}",
      `\\frac{t_{\\text{you}}}{${dtdt}}`,
      `\\frac{${t(formatSpan(result.youS, locale))}}{${rate}}`,
      t(formatSpan(result.farS, locale)),
    ),
  };
  if (p.kind === "orbit") {
    const w = weakFieldTerms(p.r, circularOrbitSpeed(p.r, { mass: p.mass }), { mass: p.mass });
    math.weak = aligned(
      dtdt,
      "1 - \\frac{GM}{r c^2} - \\frac{v^2}{2 c^2}",
      `1 - ${texNumber(-w.gravity, locale)} - ${texNumber(-w.speed, locale)}`,
    ).replace("&= 1 - \\frac", "&\\approx 1 - \\frac");
  }
  return math;
}
