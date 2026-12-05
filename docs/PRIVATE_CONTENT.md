# Private content layer

Editorial content and brand artwork are owned by Inner Light, are not covered by the
AGPL licence of this repository, and are kept in a separate private package. This
repository ships samples in their place so every service builds and runs.

## Package layout

```
private-content/
  content/
    blog/        *.mdx blog articles
    learn/       *.md learn guides
    trust/       about.md, methodology.md, editorial-policy.md
  data/          editorial JSON and markdown (full replacement of frontend/data)
  public/        brand files, IndexNow key file, full places index
  src-content/
    src/...      TypeScript prose modules and brandAssets.ts, mirrored to frontend/src/...
```

## What is sampled in this repository

| Area | Production (private) | Sample here |
| --- | --- | --- |
| `frontend/content/blog/` | All blog articles | `example.mdx` |
| `frontend/content/learn/` | All learn guides | `panchang.md` (other slugs fall back to the catalog sections in code) |
| `frontend/content/trust/` | About, Methodology, Editorial policy | Short boilerplate versions with the AGPL notice |
| `frontend/data/compatibility/` | 78 pair readings + extended packs | 2 pairs, 1 extended entry |
| `frontend/data/panchang/city-depth/` | Copy for every almanac city | `delhi.json` (other cities render without the depth section) |
| `frontend/data/signs/` | 12 sign guides | 12 one-paragraph placeholders (all 12 are required by the sign pages) |
| `frontend/data/festivals/` | Festival articles | `dhanteras.md` |
| `frontend/data/sky/` | Moon phase and retrograde guides; 2026–2028 station catalogue | Placeholder guides; Mercury stations and 12 moon phases |
| `frontend/data/sky-events.json` | Sky event calendar | 1 event |
| `frontend/data/horoscope/` | Moon-house reading banks, house and month meta, noon sky cache | Complete 12×12 shapes with placeholder text (validators require every cell); the noon sky cache is real Swiss Ephemeris output for 2026–2028 so static builds work without the API |
| `frontend/data/promos.json` | Seasonal notices | Empty list |
| `frontend/src/features/guides/content/festival*.json` | Festival seed, observances and civil-date tables | Subsets (5 seed festivals; observances for Delhi, London, New York with a sample-only fallback to Delhi) |
| TypeScript prose modules (see below) | Full prose | Same exports, types and logic; prose strings replaced by `"Sample copy."` |
| `frontend/public/` brand files | Logo, mark, favicons, Open Graph images, web manifest, `llms.txt`, `ads.txt`, IndexNow key | `public/brand/placeholder-*.svg`, `favicon.svg`, `og/default.svg`, sample `site.webmanifest`, `INDEXNOW_KEY_PLACEHOLDER.txt` |
| `frontend/public/data/places.json` (+ `.gz`) | Full GeoNames-derived place index | 5 places, no `.gz` (the loader falls back to the JSON file) |
| `frontend/src/shared/config/brandAssets.ts` | Real brand file paths | Placeholder paths |

TypeScript prose modules overlaid from `src-content/`:

- `src/features/horoscope/prose.ts`, `shortProse.ts`, `mercuryBannerCopy.ts`
- `src/features/learn/nakshatra/copy.ts`
- `src/features/learn/articles/*.ts`
- `src/features/daily/compatibilityProse.ts`, `signProfiles.ts`
- `src/shared/config/cityPageCopy.ts`
- `src/lib/horoscope/composeEngineCopy.ts`
- `src/features/numerology/chaldean/content.ts`
- `src/shared/config/brandAssets.ts`

## How production uses it

1. **Overlay** — `frontend/scripts/apply-private-content.mjs <package>` (or
   `INNER_LIGHT_CONTENT_PATH=<package> npm run content:apply`) replaces `content/*` and
   `data/`, copies `public/` and `src-content/` over the samples, removes the
   placeholder brand folder and IndexNow placeholder, and deletes `.sample-content`.
   This is the step production deploys run before `npm run build`.
2. **Read in place** — with `INNER_LIGHT_CONTENT_PATH=<package>`, the file-system
   loaders that go through `getContentRoot()` (`src/shared/lib/contentRoot.ts`) read
   `content/` and `data/` from the package:
   blog posts, learn and trust markdown, sign guides, festival articles, sky guides and
   station catalogue, sky events, city depth, extended compatibility, promos, noon sky
   cache, and the sitemap / word-floor helpers. Statically imported JSON
   (`data/compatibility/pairs.json`, `data/horoscope/*.json`, the guides JSON packs),
   the TypeScript prose modules and `public/` files are compiled or served from the
   frontend folder, so they need the overlay.

## Sample mode

`frontend/.sample-content` (or `INNER_LIGHT_SAMPLE_CONTENT=1`) makes
`scripts/prebuild.mjs` skip checks that only make sense for production content:
festival date tables, blog engine tables, indexability word floors, city-depth
uniqueness and sky-events coverage. Routing generation, legal placeholder checks,
blog frontmatter, horoscope bank shape and SEO file generation always run.
`INNER_LIGHT_SAMPLE_CONTENT=0` forces all checks.

Sample pages are expected to be thin; most will be `noindex` under the site's word-floor
policy. That is intended.
