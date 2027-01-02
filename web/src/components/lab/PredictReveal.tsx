import { useId } from "react";
import {
  ask,
  choose,
  explore,
  type FlowState,
  isCorrect,
  reveal,
} from "../../lab/engine/flow";
import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";

const primary =
  "mt-3 min-h-11 rounded-lg bg-accent px-4 font-semibold text-white disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-accent";

/**
 * Question → prediction → reveal → explore (docs/didactic-lab-spec.md). The island owns the
 * FlowState; this component renders the current step and reports the next one.
 */
export default function PredictReveal({
  flow,
  onFlow,
  question,
  options,
  correct,
  mistake,
  locale,
  testId = "lab",
}: {
  flow: FlowState;
  onFlow: (f: FlowState) => void;
  question: string;
  options: readonly string[];
  correct: number;
  /** One line about the most common wrong answer, shown when the prediction was wrong. */
  mistake: string;
  locale: Locale;
  /** Prefix of the test ids, for a page with more than one question. */
  testId?: string;
}) {
  const o = { locale };
  const name = useId();
  const verdict = isCorrect(flow, correct);
  const revealed = flow.step === "reveal" || flow.step === "explore";
  return (
    <section
      className="mt-4 rounded-lg border border-slate-300 p-4 dark:border-slate-600"
      data-testid={`${testId}-flow`}
      data-step={flow.step}
    >
      <p className="font-semibold text-balance" data-testid={`${testId}-question`}>
        {question}
      </p>
      {flow.step === "question" && (
        <button
          type="button"
          className={primary}
          onClick={() => onFlow(ask(flow))}
          data-testid={`${testId}-predict`}
        >
          {m.lab_next({}, o)}
        </button>
      )}
      {flow.step !== "question" && (
        <fieldset className="mt-3" disabled={revealed}>
          <legend className="sr-only">{m.lab_your_prediction({}, o)}</legend>
          {options.map((text, i) => (
            <label key={text} className="flex min-h-11 items-center gap-2">
              <input
                type="radio"
                name={name}
                checked={flow.answer === i}
                onChange={() => onFlow(choose(flow, i))}
                data-testid={`${testId}-option-${i}`}
              />
              <span
                className={revealed && i === correct ? "font-semibold" : ""}
              >
                {text}
              </span>
            </label>
          ))}
        </fieldset>
      )}
      {flow.step === "predict" && (
        <button
          type="button"
          className={primary}
          disabled={flow.answer === null}
          onClick={() => onFlow(reveal(flow))}
          data-testid={`${testId}-reveal`}
        >
          {m.lab_reveal({}, o)}
        </button>
      )}
      {revealed && (
        <p
          className="mt-3"
          role="status"
          data-testid={`${testId}-verdict`}
          data-correct={verdict === true}
        >
          <strong>{verdict ? m.lab_correct({}, o) : m.lab_wrong({}, o)}</strong>{" "}
          {verdict ? "" : mistake}
        </p>
      )}
      {flow.step === "reveal" && (
        <button
          type="button"
          className={primary}
          onClick={() => onFlow(explore(flow))}
          data-testid={`${testId}-explore`}
        >
          {m.lab_explore({}, o)}
        </button>
      )}
    </section>
  );
}
