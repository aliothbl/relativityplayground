/**
 * Writes src/lab/starflight/stars.json, the real sky of lab module 6 (SPEC lab-starflight):
 *   curl -LO https://raw.githubusercontent.com/astronexus/HYG-Database/main/hyg/CURRENT/hygdata_v41.csv
 *   node scripts/star-catalogue.mjs hygdata_v41.csv
 * The result is committed, so the site builds without network. HYG is CC BY-SA 4.0, and so is the
 * file written here (the rest of the repository is MIT).
 *
 * Each star is 6 little-endian 16-bit numbers, brightest star first: direction x, y, z (×32767),
 * distance (tenths of a light-year, unsigned, capped: HYG marks unknown distances as very far),
 * magnitude (×100) and B−V (×1000). Axes are the ship's: z ahead (toward Alnilam, the middle of
 * Orion's belt), y up (north), x right (west: that is how the sky looks from inside).
 */
import { readFileSync, writeFileSync } from "node:fs";

const MAX_MAG = 6.5;
const LIGHT_YEARS_PER_PARSEC = 3.261563777;
const SUN_LIKE_BV = 0.65; // for the few stars without a measured colour
const ORION = [27989, 25336, 25930, 26311, 26727, 27366, 24436, 26207];
const ALNILAM = 26311;

const [header, ...lines] = readFileSync(process.argv[2], "utf8").trim().split(/\r?\n/);
// No field of HYG holds a comma, so a plain split is enough; quotes only wrap text.
const cells = (line) => line.split(",").map((c) => c.replace(/^"|"$/g, ""));
const names = cells(header);
const at = Object.fromEntries(names.map((n, i) => [n, i]));
const stars = lines
  .map(cells)
  .map((c) => {
    if (c.length !== names.length) throw new Error(`unexpected row: ${c.join(",")}`);
    return {
      hip: Number(c[at.hip]),
      name: c[at.proper],
      ra: (Number(c[at.ra]) * Math.PI) / 12,
      dec: (Number(c[at.dec]) * Math.PI) / 180,
      ly: Number(c[at.dist]) * LIGHT_YEARS_PER_PARSEC,
      mag: Number(c[at.mag]),
      bv: c[at.ci] === "" ? SUN_LIKE_BV : Number(c[at.ci]),
    };
  })
  .filter((s) => s.name !== "Sol" && s.mag <= MAX_MAG)
  .sort((a, b) => a.mag - b.mag);

const unit = ({ ra, dec }) => [Math.cos(dec) * Math.cos(ra), Math.cos(dec) * Math.sin(ra), Math.sin(dec)];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const ahead = unit(stars.find((s) => s.hip === ALNILAM));
const east = cross([0, 0, 1], ahead);
const size = Math.hypot(...east);
const right = east.map((v) => -v / size);
const up = cross(right, ahead);

const data = Buffer.alloc(stars.length * 12);
stars.forEach((s, i) => {
  const d = unit(s);
  [right, up, ahead].forEach((axis, k) => data.writeInt16LE(Math.round(dot(d, axis) * 32767), i * 12 + 2 * k));
  data.writeUInt16LE(Math.min(Math.round(s.ly * 10), 65535), i * 12 + 6);
  data.writeInt16LE(Math.round(s.mag * 100), i * 12 + 8);
  data.writeInt16LE(Math.round(s.bv * 1000), i * 12 + 10);
});
const out = {
  source: "HYG Database v4.1, https://github.com/astronexus/HYG-Database",
  licence: "CC BY-SA 4.0, https://creativecommons.org/licenses/by-sa/4.0/",
  changes: "Stars up to magnitude 6.5 without the Sun, turned to the ship's axes and rounded",
  count: stars.length,
  orion: Object.fromEntries(ORION.map((hip) => [hip, stars.findIndex((s) => s.hip === hip)])),
  data: data.toString("base64"),
};
writeFileSync(new URL("../src/lab/starflight/stars.json", import.meta.url), `${JSON.stringify(out, null, 2)}\n`);
console.log(`${stars.length} stars, ${data.length} bytes`);
