# Inner Light frontend

**License: AGPL-3.0-or-later** (see the [root LICENSE](../LICENSE)). Part of the Inner Light monorepo; see the [root README](../README.md).

Next.js site for Inner Light (static export, `output: 'export'`). Server code and build-time rendering call the application API in [`../api`](../api) through the server-only `INNER_LIGHT_API_BASE_URL`; the API calls the calculation service in [`../calc-engine`](../calc-engine).

## Sample content vs production content

This folder ships **sample content** so it builds without the private editorial package:

- `content/` (blog, learn, trust pages), `data/` (sign guides, festival articles, city depth, horoscope banks, compatibility, sky events) hold short placeholders with the same shapes as production.
- A few TypeScript prose modules (`src/features/horoscope/prose.ts`, `src/features/learn/articles/*.ts`, and others listed in [`../docs/PRIVATE_CONTENT.md`](../docs/PRIVATE_CONTENT.md)) keep their exports and logic but carry placeholder strings.
- `public/` has placeholder brand artwork (`public/brand/`, `public/favicon.svg`, `public/og/default.svg`). Paths are configured in `src/shared/config/brandAssets.ts`.
- The `.sample-content` marker tells `npm run build` to skip content-quality checks that only make sense against production content.

Production content is **not** covered by the AGPL licence and is not in this repository.

### Using the private content package

Two mechanisms, usually combined:

1. **Overlay (required for production).** Copy the private package over the samples before building:

   ```bash
   node scripts/apply-private-content.mjs /path/to/private-content
   # or: INNER_LIGHT_CONTENT_PATH=/path/to/private-content npm run content:apply
   npm run build
   ```

   The script replaces `content/*` and `data/` with the package versions, copies `public/` and `src-content/` (TypeScript prose modules, `brandAssets.ts`) file by file, and removes `.sample-content` so every prebuild check runs. Use `--dry-run` to preview.

2. **Read in place (development).** Set `INNER_LIGHT_CONTENT_PATH` to the package root. File-system loaders (`src/shared/lib/contentRoot.ts` → `getContentRoot()`) then read `content/` and `data/` from the package. Statically imported JSON, TypeScript prose modules and `public/` files still come from this folder, so use the overlay for a faithful production build.

## Local run

```bash
cp .env.example .env.local
npm ci
npm run dev
```

Run the API and calculation service alongside (see the root README) and set `INNER_LIGHT_API_BASE_URL=http://127.0.0.1:8001` in `.env.local` — use **`127.0.0.1`, not `localhost`**, so Node does not resolve to IPv6 `::1`.

### Prebuild

`npm run build` runs `scripts/prebuild.mjs` first:

- Always: static routing generation, legal placeholder check, blog frontmatter check, horoscope bank shape check, SEO file generation.
- Production content only (skipped when `.sample-content` exists or `INNER_LIGHT_SAMPLE_CONTENT=1`; forced with `INNER_LIGHT_SAMPLE_CONTENT=0`): festival dates, blog engine tables, indexability, city-depth uniqueness, sky-events coverage.

### Almanac window (optional)

`npm run prebuild:almanac` writes `public/data/almanac/` from a running API so city panchang and choghadiya pages embed data at build time. It is **not** required: without it, city pages ship as client-loading shells. Public CI does not run it.

Optional: `INNER_LIGHT_BUILD_FETCH_CONCURRENCY` (default `3`) caps concurrent API fetches during the build.

## Checks

```bash
npm ci
npx tsc --noEmit
npx next lint
npm run build
```

The root `.github/workflows/ci.yml` runs these on every push and pull request.
