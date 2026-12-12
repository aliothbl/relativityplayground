/**
 * Open Graph preview images, rendered at build time: Satori lays out the text (only strings from
 * en.json) as SVG, resvg turns it into a 1200×630 PNG. Build-time only (Node): never imported by
 * client code.
 */
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { Resvg } from "@resvg/resvg-js";
import satori from "satori";
import { OG_HEIGHT, OG_WIDTH } from "./og-size";

export { OG_HEIGHT, OG_WIDTH };

const require = createRequire(import.meta.url);
const font = (weight: 400 | 700) =>
  readFileSync(require.resolve(`@fontsource/inter/files/inter-latin-${weight}-normal.woff`));

let fonts: { name: string; data: Buffer; weight: 400 | 700; style: "normal" }[] | undefined;

type Node = { type: string; props: Record<string, unknown> };
const el = (type: string, style: Record<string, unknown>, children?: unknown): Node => ({
  type,
  props: { style, children },
});

/** A preview card: the site name above, the page title large, the description below. */
export async function renderOgImage(site: string, title: string, description: string): Promise<Uint8Array<ArrayBuffer>> {
  fonts ??= [
    { name: "Inter", data: font(400), weight: 400, style: "normal" },
    { name: "Inter", data: font(700), weight: 700, style: "normal" },
  ];
  const tree = el(
    "div",
    {
      width: OG_WIDTH,
      height: OG_HEIGHT,
      display: "flex",
      flexDirection: "column",
      justifyContent: "flex-start",
      padding: 64,
      background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 60%, #4f46e5 100%)",
      color: "#f8fafc",
      fontFamily: "Inter",
    },
    [
      el("div", { display: "flex", alignItems: "center", fontSize: 34, fontWeight: 700, color: "#c7d2fe" }, [
        el("div", { width: 28, height: 28, borderRadius: 14, background: "#a5b4fc", marginRight: 18 }),
        site,
      ]),
      // Explicit widths: Satori measures wrapped text against them (the longest description, Spacetime
      // Fabric, needs 3 lines).
      el("div", { display: "flex", flexDirection: "column", width: OG_WIDTH - 128, marginTop: 150 }, [
        el("div", { display: "flex", width: OG_WIDTH - 128, fontSize: 76, fontWeight: 700, lineHeight: 1.1, marginBottom: 24 }, title),
        el("div", { display: "flex", width: OG_WIDTH - 128, fontSize: 32, lineHeight: 1.35, color: "#e2e8f0" }, description),
      ]),
    ],
  );
  const svg = await satori(tree as Parameters<typeof satori>[0], { width: OG_WIDTH, height: OG_HEIGHT, fonts });
  return new Uint8Array(new Resvg(svg, { fitTo: { mode: "width", value: OG_WIDTH } }).render().asPng());
}
