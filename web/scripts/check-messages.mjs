// Fails the build when Paraglide compiled without messages. paraglide-js compile only warns
// (and exits 0) when it cannot load an inlang plugin, which leaves `m.*` undefined at build time.
import { readFileSync } from "node:fs";
import * as m from "../src/paraglide/messages.js";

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
