// Fails the build when Paraglide compiled without messages. paraglide-js compile only warns
// (and exits 0) when it cannot load an inlang plugin, which leaves `m.*` undefined at build time.
import { readFileSync } from "node:fs";
import * as m from "../src/paraglide/messages.js";
import { parityErrors } from "./i18n-parity.mjs";

const keys = Object.keys(
  JSON.parse(
    readFileSync(new URL("../src/i18n/en.json", import.meta.url), "utf8"),
  ),
).filter((k) => !k.startsWith("$"));
const missing = keys.filter((k) => typeof m[k] !== "function");
if (missing.length > 0) {
  console.error(
    `paraglide: ${missing.length}/${keys.length} messages missing after compile (e.g. ${missing.slice(0, 3).join(", ")})`,
  );
  process.exit(1);
}
console.log(`paraglide: ${keys.length} messages compiled`);

// Every other locale must have exactly en.json's keys and {placeholders} (SPEC i18n-pt-routing).
const settings = JSON.parse(readFileSync(new URL("../project.inlang/settings.json", import.meta.url), "utf8"));
const read = (l) => JSON.parse(readFileSync(new URL(`../src/i18n/${l}.json`, import.meta.url), "utf8"));
const source = read(settings.baseLocale);
const problems = settings.locales
  .filter((l) => l !== settings.baseLocale)
  .flatMap((l) => parityErrors(source, read(l), l));
if (problems.length > 0) {
  console.error(`i18n parity: ${problems.length} problem(s)\n  ${problems.slice(0, 20).join("\n  ")}`);
  process.exit(1);
}
console.log(`i18n parity: ${settings.locales.join(", ")} in sync`);
