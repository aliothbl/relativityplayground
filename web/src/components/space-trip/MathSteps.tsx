import { useEffect, useState } from "react";
import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";
import { loadKatex } from "../../scenarios/space-trip/katex";

type Katex = Awaited<ReturnType<typeof loadKatex>>;
export type MathStep = { id: string; label: string; tex: string };

/** Math tab body: KaTeX (lazy, P-6) renders each substituted equation; MathML keeps it readable by screen readers. */
export default function MathSteps({
  rows,
  intro,
  locale,
}: {
  rows: readonly MathStep[];
  intro: string;
  locale: Locale;
}) {
  const o = { locale };
  const [katex, setKatex] = useState<Katex | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    loadKatex().then(
      (k) => live && setKatex(() => k),
      () => live && setFailed(true),
    );
    return () => {
      live = false;
    };
  }, []);

  return (
    <div className="space-y-3" data-testid="math-steps" data-ready={katex !== null}>
      <p>{intro}</p>
      {!katex && !failed && <p aria-live="polite">{m.why_math_loading({}, o)}</p>}
      {rows.map((r) => (
        <section key={r.id} className="space-y-1">
          <h3 className="text-sm font-semibold">{r.label}</h3>
          {katex ? (
            <div
              className="overflow-x-auto py-1"
              // Long equations scroll sideways on phones: focusable so keyboard users can scroll too.
              tabIndex={0}
              role="group"
              aria-label={r.label}
              data-testid={`math-${r.id}`}
              // KaTeX output from our own TeX: user values pass through texText() escaping.
              dangerouslySetInnerHTML={{
                __html: katex.renderToString(r.tex, { displayMode: true, throwOnError: false, output: "htmlAndMathml" }),
              }}
            />
          ) : (
            failed && (
              <code className="block overflow-x-auto text-sm" data-testid={`math-${r.id}`}>
                {r.tex}
              </code>
            )
          )}
        </section>
      ))}
    </div>
  );
}
