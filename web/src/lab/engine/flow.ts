/**
 * The four-step script every lab module follows (docs/didactic-lab-spec.md): question →
 * prediction → reveal → explore. Pure: the island keeps one FlowState and replaces it.
 * The prediction stays in memory and in the URL only (no cookie, P-5).
 */

export const STEPS = ["question", "predict", "reveal", "explore"] as const;
export type Step = (typeof STEPS)[number];
export const isStep = (s: string | null): s is Step =>
  (STEPS as readonly (string | null)[]).includes(s);

export interface FlowState {
  step: Step;
  /** The option the user picked (index), or null before answering. */
  answer: number | null;
}

export const startFlow = (): FlowState => ({ step: "question", answer: null });

/** Question → predict. */
export const ask = (f: FlowState): FlowState =>
  f.step === "question" ? { ...f, step: "predict" } : f;

/** Pick an option while predicting; changing your mind is allowed until the reveal. */
export const choose = (f: FlowState, option: number): FlowState =>
  f.step === "predict" && Number.isInteger(option) && option >= 0
    ? { ...f, answer: option }
    : f;

/** Reveal only once an answer is chosen. */
export const reveal = (f: FlowState): FlowState =>
  f.step === "predict" && f.answer !== null ? { ...f, step: "reveal" } : f;

/** After the reveal, the sliders and frame switch unlock. */
export const explore = (f: FlowState): FlowState =>
  f.step === "reveal" ? { ...f, step: "explore" } : f;

/** Skip the script and explore right away (a shared link or a returning user). */
export const skipToExplore = (f: FlowState): FlowState => ({
  ...f,
  step: "explore",
});

export const isCorrect = (f: FlowState, correct: number): boolean | null =>
  f.answer === null ? null : f.answer === correct;

/** Explore controls are locked until the reveal has happened. */
export const exploreUnlocked = (f: FlowState): boolean => f.step === "explore";
