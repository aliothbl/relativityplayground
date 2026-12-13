// @ts-check
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import { AstroPWAIntegration } from "@vite-pwa/astro";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://relativityplayground.com",
  output: "static",
  trailingSlash: "always",
  integrations: [
    react(),
    // Installable, offline after the first visit (SPEC site-share-donate-pwa). Precache the whole
    // static build; a new deploy updates the worker on its own (no stale physics).
    AstroPWAIntegration({
      registerType: "autoUpdate",
      injectRegister: "script", // emits /registerSW.js; Base.astro loads it
      // Manifests are per locale: src/pages/[locale]/manifest.webmanifest.ts (+ /manifest.webmanifest = en).
      manifest: false,
      generateSW: {
        globPatterns: ["**/*.{html,js,css,svg,png,woff2,webmanifest}"],
        globIgnores: ["og/**"],
        navigateFallback: null,
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
      },
      experimental: { directoryAndTrailingSlashHandler: true },
    }),
  ],
  i18n: {
    locales: ["en", "pt", "es"],
    defaultLocale: "en",
    routing: { prefixDefaultLocale: true, redirectToDefaultLocale: false },
  },
  vite: { plugins: [tailwindcss()] },
});
