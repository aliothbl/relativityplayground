# relativityplayground.com — website

Astro + TypeScript static site with React islands, Tailwind CSS, Radix UI and Paraglide JS.

```sh
npm ci
npm run dev      # http://localhost:4321/en/
npm run lint     # ESLint, incl. i18next/no-literal-string (P-3)
npm run check    # astro check (TypeScript)
npm test         # Vitest
npm run e2e      # Playwright smoke at 360×740 (own preview on :4329)
npm run build    # static output in dist/
```

- **Strings** live in `src/i18n/en.json` (inlang project `project.inlang/`); `npm run i18n` compiles them to `src/paraglide/` (generated, git-ignored). Use `m.key({}, { locale })`.
- **Routes** are `/<locale>/…` (`src/pages/[locale]/`); `/` redirects to `/en/` (`public/_redirects` gives a real 301 on Cloudflare).
- **Theme**: `data-theme` on `<html>`, set before paint from `localStorage.theme` or the system preference.

## Deploy (Cloudflare Pages, Git integration)

| Setting | Value |
|---|---|
| Production branch | `main` |
| Root directory | `web` |
| Build command | `npm run build` |
| Build output | `dist` |
| Env | `NODE_VERSION=22` |

PRs get preview deployments automatically.
