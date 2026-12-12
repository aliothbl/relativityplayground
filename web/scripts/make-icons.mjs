// Renders the site icon (one SVG) to the PNG sizes the PWA manifest and iOS need.
// Run once after changing the design: node scripts/make-icons.mjs (outputs are committed).
import { writeFileSync } from "node:fs";
import { Resvg } from "@resvg/resvg-js";

/** A clock face on a tilted orbit; `pad` shrinks the art into the maskable safe zone. */
const icon = (pad = 0) => {
  const s = 1 - pad * 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="${pad ? 0 : 112}" fill="#4f46e5"/>
  <g transform="translate(256 256) scale(${s}) translate(-256 -256)">
    <ellipse cx="256" cy="256" rx="200" ry="78" fill="none" stroke="#c7d2fe" stroke-width="18" transform="rotate(-25 256 256)"/>
    <circle cx="256" cy="256" r="108" fill="#f8fafc"/>
    <path d="M256 186 V256 L304 284" fill="none" stroke="#0f172a" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="424" cy="178" r="22" fill="#fbbf24"/>
  </g>
</svg>`;
};

const png = (svg, size) => new Resvg(svg, { fitTo: { mode: "width", value: size } }).render().asPng();
writeFileSync("public/favicon.svg", icon());
writeFileSync("public/icons/icon-192.png", png(icon(), 192));
writeFileSync("public/icons/icon-512.png", png(icon(), 512));
writeFileSync("public/icons/maskable-512.png", png(icon(0.1), 512));
writeFileSync("public/icons/apple-touch-icon.png", png(icon(0.06).replace('rx="0"', 'rx="0"'), 180));
console.log("icons written");
