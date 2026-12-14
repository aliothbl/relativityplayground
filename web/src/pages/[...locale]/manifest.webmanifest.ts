import type { APIRoute, GetStaticPaths } from "astro";
import { type Locale, localeStaticPaths } from "../../lib/locales";
import { manifestResponse } from "../../lib/manifest";

// English at /manifest.webmanifest (also what installs made before per-locale manifests point at),
// the others at /<locale>/manifest.webmanifest; old /en/manifest.webmanifest 301s here.
export const getStaticPaths = localeStaticPaths satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) => manifestResponse((props as { locale: Locale }).locale);
