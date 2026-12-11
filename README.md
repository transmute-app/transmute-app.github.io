# Transmute Website

The marketing and documentation website for [Transmute](https://github.com/transmute-app/transmute) — a free, open-source, self-hosted file converter and compressor.

**Live at [transmute.sh](https://transmute.sh/)**

## About Transmute

Transmute lets you convert images, video, audio, data, documents, 3D models, and diagrams on your own hardware — no file size limits, no watermarks, and full privacy. It can also compress images, PDFs, audio, video, and GIFs to shrink files while keeping their format. See the [main repository](https://github.com/transmute-app/transmute) for the application itself.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | React 19 · TypeScript |
| Build | Vite 8 |
| Styling | Tailwind CSS 3 · `@tailwindcss/typography` |
| Routing | React Router v7 |
| Docs | @mdx-js/rollup · remark-gfm · rehype-highlight · Pagefind |
| Linting | ESLint 9 · TypeScript-ESLint |

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 20.19+ (or 22.12+)
- npm (or any compatible package manager)

### Install & Run

```bash
# Clone the repository
git clone https://github.com/transmute-app/transmute-app.github.io.git
cd transmute-app.github.io

# Install dependencies
npm install

# Start the development server
npm run dev
```

The site will be available at `http://localhost:5173`.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server with HMR |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint across the project |

## Project Structure

```
├── public/
│   ├── docs/           # Markdown documentation served at /docs/*
│   ├── icons/          # Favicons and app icons
│   ├── 404.html        # SPA fallback for GitHub Pages
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── components/     # Shared layout components (Header, Footer, Layout)
│   ├── hooks/          # Custom hooks (useSEO)
│   ├── pages/          # Route-level page components
│   ├── App.tsx         # Router configuration
│   ├── main.tsx        # Application entry point
│   └── index.css       # Global styles & Tailwind directives
├── index.html          # HTML shell with SEO meta tags
├── tailwind.config.js
├── vite.config.ts
└── tsconfig.json
```

## Documentation

Documentation lives as MDX files in [`src/content/docs/`](src/content/docs/) and is compiled at build time via `@mdx-js/rollup`. To add or edit a docs page:

1. Create or modify an `.mdx` file in `src/content/docs/` with YAML frontmatter (`title`, `description`, `order`).
2. The docs registry (`src/content/docs/index.ts`) auto-discovers all `.mdx` files via `import.meta.glob`.
3. The page will be accessible at `https://transmute.sh/docs/<filename>/`.

## Deployment

This site is deployed to **GitHub Pages** with a custom domain (`transmute.sh`). Pushes to the `main` branch trigger a build and deploy workflow.

To build locally:

```bash
npm run build
```

The output is written to `dist/`.

## Contributing

Contributions are welcome! See [CONTRIBUTING.md](.github/CONTRIBUTING.md) for guidelines.

For issues with the Transmute application itself, please use the [main repository](https://github.com/transmute-app/transmute/issues).

## License

This project is open source under the [MIT License](https://github.com/transmute-app/transmute/blob/main/LICENSE).

## Static HTML and SEO

`npm run build` builds the browser bundle and a temporary server bundle, then prerenders every sitemap URL using the same React components. Only `dist/` is deployed to GitHub Pages; no runtime Node server is needed. React hydrates the generated content for search, navigation and other interactive features. Unknown URLs use the static, noindex `404.html`.

Conversion pages use the reviewed compatibility snapshot in `src/data/conversions.json`. To update it, run `npm run refresh-conversions`, review the changed directions against the published registry, then run `npm run lint`, `npm run build` and `npm run check-seo`. Builds do not require the registry to be online. Refresh this snapshot when releasing changes to format support; the app instance remains authoritative for its installed converters.

Format-specific editorial content lives in `src/content/formatGuides.ts`. Comparison pages live in `src/content/comparisons/*.mdx` and are discovered automatically for routes, metadata and the sitemap. Check vendor facts and update the review date when editing comparisons.

Install-guide and PikaPods link clicks emit the GA4 `install_click` intent event. No file data, filenames or query strings are included. GA4 key-event configuration is separate from the website; see the [search growth review](docs/seo-review-2026-12-10.md) for baseline evidence and follow-up measurement.
