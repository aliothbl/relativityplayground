import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { GLOSSARY_PT } from "./glossary";

const pt = JSON.parse(readFileSync(new URL("./pt.json", import.meta.url), "utf8")) as Record<string, string>;
const messages = Object.entries(pt).filter(([k]) => !k.startsWith("$"));

describe("pt-BR glossary", () => {
  for (const g of GLOSSARY_PT) {
    it(`${g.en} → ${g.pt}: no forbidden variant`, () => {
      const hits = messages
        .flatMap(([k, v]) => g.forbidden.filter((f) => v.toLowerCase().includes(f)).map((f) => `${k}: "${f}"`));
      expect(hits).toEqual([]);
    });
  }
});
