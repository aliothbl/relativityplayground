/**
 * KaTeX is ~270 kB with its CSS and fonts, so it is never in the initial page (P-6): the Why?
 * drawer calls loadKatex() when it opens and the Math tab awaits the same promise.
 * The stylesheet is attached at runtime from its built URL: a plain CSS import would make Astro
 * hoist it into the page <head> even from a dynamic import.
 */
type Katex = typeof import("katex").default;

let pending: Promise<Katex> | undefined;

function attachStylesheet(href: string): Promise<void> {
  const existing = document.querySelector<HTMLLinkElement>(`link[data-katex]`);
  if (existing) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    link.dataset["katex"] = "";
    link.onload = () => resolve();
    link.onerror = () => {
      link.remove();
      reject(new Error("KaTeX stylesheet failed to load"));
    };
    document.head.append(link);
  });
}

export function loadKatex(): Promise<Katex> {
  pending ??= Promise.all([
    import("katex"),
    import("katex/dist/katex.min.css?url").then((css) => attachStylesheet(css.default)),
  ]).then(
    ([k]) => k.default,
    (err: unknown) => {
      pending = undefined; // let a later open retry after a network failure
      throw err;
    },
  );
  return pending;
}
