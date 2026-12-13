import type { APIRoute } from "astro";
import { DEFAULT_LOCALE } from "../lib/locales";
import { manifestResponse } from "../lib/manifest";

/** Kept for installs made before per-locale manifests (they point at /manifest.webmanifest). */
export const GET: APIRoute = () => manifestResponse(DEFAULT_LOCALE);
