# Inner Light

**License: [GNU Affero General Public License v3.0 or later](./LICENSE) (AGPL-3.0-or-later)** · Copyright (C) 2026 Inner Light

This repository is the complete source code of [Inner Light](https://inner-light.live): the
website, the application API and the calculation service, published together under the
AGPL-3.0-or-later. Production is built and deployed from this repository plus a private
content layer (see [Private content](#private-content-and-brand-assets)).

## Layout

| Folder | What it is | Stack |
| --- | --- | --- |
| [`frontend/`](./frontend) | Website (static export) and a small Cloudflare Worker gateway | Next.js, React, TypeScript, Tailwind |
| [`api/`](./api) | Application API: public `/api/v1` routes, Postgres, Redis cache, RQ worker | Python, FastAPI, SQLAlchemy |
| [`calc-engine/`](./calc-engine) | Calculation service wrapping Swiss Ephemeris and the AGPL astrology libraries | Python, FastAPI |
| [`docs/`](./docs) | Deployment and content-layer notes | Markdown |

Request flow: browser → `frontend` (static pages, client fetches) → `api` → `calc-engine` → Swiss Ephemeris.

## Licence

All code in this repository is licensed under the **GNU Affero General Public License,
version 3 or (at your option) any later version**. See [`LICENSE`](./LICENSE) and
[`COPYRIGHT`](./COPYRIGHT). The copyright holder is **Inner Light**.

If you run a modified version of this software as a network service, the AGPL requires
you to offer your users the Corresponding Source of your modified version.

Third-party dependencies keep their own licences; see
[`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md). The vendored helpers in
`calc-engine/vendor/vedic_jyotish/` are MIT-licensed.

### Swiss Ephemeris

Planetary positions, houses, ayanamsa and horizon events come from the **Swiss
Ephemeris**, copyright **Astrodienst AG**, Switzerland (authors Dieter Koch and Alois
Treindl), <https://www.astro.com/swisseph/>. The Swiss Ephemeris is dual-licensed;
Inner Light uses it under the **AGPL licence option** and does not use the Swiss
Ephemeris Professional License. The names of the authors and of Astrodienst AG are
not used to promote this product beyond the attribution required by the licence.

### AGPL libraries used by the calculation service

| Package (PyPI) | Import name | Licence | Role |
| --- | --- | --- | --- |
| `pysweph` (and `pyswisseph`, pulled in transitively) | `swisseph` | Swiss Ephemeris, AGPL option | Positions, houses, ayanamsa, rise/set |
| `kerykeion` | `kerykeion` | AGPL-3.0 | Western natal charts and synastry |
| `PyJHora` | `jhora` | AGPL-3.0 | Optional Vedic backend (`VEDIC_PROVIDER=pyhora`) |
| `drik-panchanga` | `panchanga` | AGPL-3.0-or-later | Panchang and choghadiya limbs |

Only the adapter modules in `calc-engine/app/services/` import these libraries directly;
`calc-engine/tests/test_agpl_isolation.py` enforces that.

## Private content and brand assets

The following are **not** part of this repository and are **not** covered by the AGPL:

- Editorial content: blog articles, learn guides, About/Methodology/Editorial pages,
  sign guides, festival articles, city panchang copy, horoscope reading banks,
  compatibility text and similar prose.
- The Inner Light name, logo, mark, favicons, social images and other brand artwork.
- Operational files such as the IndexNow key file.

So that the code builds and runs, `frontend/` ships **sample content** with the same
shapes as production (placeholder prose, placeholder SVG artwork) and a
`frontend/.sample-content` marker. Production overlays a private content package onto
`frontend/` before building:

```bash
cd frontend
node scripts/apply-private-content.mjs /path/to/private-content
npm run build
```

`INNER_LIGHT_CONTENT_PATH` can also point the file-system content loaders at the
package without copying (useful in development). Details, including the full list of
sampled files, are in [`docs/PRIVATE_CONTENT.md`](./docs/PRIVATE_CONTENT.md).

## Running locally

Prerequisites: Node.js 20+, Python 3.11+ with [Poetry](https://python-poetry.org/),
Docker (for Postgres and Redis).

1. **Calculation service** (port 8000)

   ```bash
   cd calc-engine
   cp .env.example .env
   poetry install
   poetry run uvicorn app.main:app --reload --port 8000
   ```

2. **Application API** (port 8001). `docker compose up` starts Postgres, Redis, the API
   and the worker; or run Postgres/Redis yourself and start uvicorn:

   ```bash
   cd api
   cp .env.example .env          # CALC_ENGINE_BASE_URL=http://localhost:8000
   poetry install
   poetry run alembic upgrade head
   poetry run uvicorn app.main:app --reload --port 8001
   ```

3. **Website** (port 3000)

   ```bash
   cd frontend
   cp .env.example .env.local    # INNER_LIGHT_API_BASE_URL=http://127.0.0.1:8001
   npm ci
   npm run dev
   ```

`npm run build` in `frontend/` produces the static export in `frontend/out/`. In sample
mode it skips content-quality checks that need production content.

Tests:

```bash
(cd calc-engine && poetry run pytest && poetry run ruff check app tests && poetry run mypy)
(cd api && poetry run pytest && poetry run ruff check app tests && poetry run mypy)
(cd frontend && npx tsc --noEmit && npx next lint)
```

## Deployment

Production deploys from this public repository:

- **Website:** `frontend/` is built after applying the private content package, then
  deployed as a static export with the Worker gateway (`frontend/wrangler.static.jsonc`).
- **API and calculation service:** Docker images are built from `api/` and
  `calc-engine/` in this repository.
- **Secrets** come only from environment variables on the deploy platform. No secret
  values are stored in this repository.

See [`docs/DEPLOY_SYNC.md`](./docs/DEPLOY_SYNC.md).

## Contributions

Outside contributions (pull requests, patches) are **not accepted at this time**.
Bug reports about calculations are welcome at support@inner-light.live.
Security issues: see `frontend/public/.well-known/security.txt`.

## Contact

Inner Light · Aanukul Mishra · aanukul@inner-light.live
