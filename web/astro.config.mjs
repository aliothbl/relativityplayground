// @ts-check
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import { AstroPWAIntegration } from "@vite-pwa/astro";
import { defineConfig } from "astro/config";
import en from "./src/i18n/en.json" with { type: "json" };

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
      manifest: {
        name: en.site_name,
        short_name: en.site_name,
        description: en.site_description,
        lang: "en",
        start_url: "/en/",
        scope: "/",
        display: "standalone",
        background_color: "#0f172a",
        theme_color: "#4f46e5",
        icons: [
          { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      generateSW: {
        globPatterns: ["**/*.{html,js,css,svg,png,woff2}"],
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
    locales: ["en"],
    defaultLocale: "en",
    routing: { prefixDefaultLocale: true, redirectToDefaultLocale: false },
  },
  vite: { plugins: [tailwindcss()] },
});
