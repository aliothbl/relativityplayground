import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { GLOSSARY_ES, GLOSSARY_PT, type GlossaryEntry } from "./glossary";

const messages = (locale: string) =>
  Object.entries(
    JSON.parse(readFileSync(new URL(`./${locale}.json`, import.meta.url), "utf8")) as Record<string, string>,
  ).filter(([k]) => !k.startsWith("$"));

function check(locale: string, glossary: readonly GlossaryEntry[]) {
  describe(`${locale} glossary`, () => {
    const all = messages(locale);
    for (const g of glossary) {
      it(`${g.en} → ${g.pt}: no forbidden variant`, () => {
        const hits = all.flatMap(([k, v]) =>
          g.forbidden.filter((f) => v.toLowerCase().includes(f)).map((f) => `${k}: "${f}"`),
        );
        expect(hits).toEqual([]);
      });
    }
  });
}

check("pt", GLOSSARY_PT);
check("es", GLOSSARY_ES);
