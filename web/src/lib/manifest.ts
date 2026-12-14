import { m } from "../paraglide/messages.js";
import { LANG_TAG, type Locale, localeHref } from "./locales";

/** Web app manifest for one locale (SPEC i18n-pt-routing): name and description from its JSON. */
export function webManifest(locale: Locale) {
  const o = { locale };
  return {
    name: m.site_name({}, o),
    short_name: m.site_name({}, o),
    description: m.site_description({}, o),
    lang: LANG_TAG[locale],
    start_url: localeHref(locale),
    scope: "/",
    display: "standalone",
    background_color: "#0f172a",
    theme_color: "#4f46e5",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}

export const manifestResponse = (locale: Locale): Response =>
  new Response(JSON.stringify(webManifest(locale)), {
    headers: { "Content-Type": "application/manifest+json" },
  });
