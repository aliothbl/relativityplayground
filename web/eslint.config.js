import js from "@eslint/js";
import astro from "eslint-plugin-astro";
import i18next from "eslint-plugin-i18next";
import globals from "globals";
import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores: ["dist/", ".astro/", "src/paraglide/", "test-results/", "playwright-report/"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...astro.configs.recommended,
  { languageOptions: { globals: { ...globals.browser, ...globals.node } } },
  // P-3: no hard-coded user-facing text in components and pages.
  {
    files: ["src/**/*.{tsx,astro}"],
    plugins: { i18next },
    rules: {
      "i18next/no-literal-string": [
        "error",
        {
          mode: "jsx-only",
          "jsx-attributes": { include: ["alt", "title", "label", "placeholder", "aria-label", "aria-description", "content"] },
        },
      ],
    },
  },
);
