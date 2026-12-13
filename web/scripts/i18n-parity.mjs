// Key and placeholder parity between en.json (source) and every other locale file (SPEC
// i18n-pt-routing). A missing or extra key, or a different set of {placeholders}, is an error.

const PLACEHOLDER = /\{([A-Za-z_][A-Za-z0-9_]*)\}/g;

/** Sorted placeholder names of a message, with repeats ("{a} {a}" → ["a", "a"]). */
export function placeholders(text) {
  return [...String(text).matchAll(PLACEHOLDER)].map((m) => m[1]).sort();
}

/** Problems of `target` against `source` (both parsed message files); empty when in parity. */
export function parityErrors(source, target, name = "target") {
  const errors = [];
  const keys = (o) => Object.keys(o).filter((k) => !k.startsWith("$"));
  const src = new Set(keys(source));
  const tgt = new Set(keys(target));
  for (const k of src) if (!tgt.has(k)) errors.push(`${name}: missing key ${k}`);
  for (const k of tgt) if (!src.has(k)) errors.push(`${name}: extra key ${k}`);
  for (const k of src) {
    if (!tgt.has(k)) continue;
    const a = placeholders(source[k]).join(",");
    const b = placeholders(target[k]).join(",");
    if (a !== b) errors.push(`${name}: ${k} placeholders {${a}} ≠ {${b}}`);
    if (String(target[k]).trim() === "") errors.push(`${name}: ${k} is empty`);
  }
  return errors;
}
