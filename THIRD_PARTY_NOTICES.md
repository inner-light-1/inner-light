# Third-party notices

Inner Light (this repository) is licensed under the **GNU Affero General Public License
v3.0 or later**. It depends on the third-party software listed below, each under its own
licence. This file is a summary; the authoritative licence text for each package ships
with that package.

To produce a complete, version-exact dump for a given build:

```bash
# frontend (from frontend/, after npm ci)
npx --yes license-checker-rseidelsohn --summary
npx --yes license-checker-rseidelsohn --csv --out THIRD_PARTY_npm.csv

# api and calc-engine (from each folder, inside the Poetry environment)
poetry run pip install pip-licenses
poetry run pip-licenses --format=markdown --with-urls
```

## 1. Swiss Ephemeris (Astrodienst AG) — AGPL option

| Item | Detail |
| --- | --- |
| Packages | `pysweph` (direct, import name `swisseph`); `pyswisseph` (transitive via `kerykeion`) |
| Authors | Dieter Koch and Alois Treindl |
| Copyright | Astrodienst AG, Switzerland |
| Licence option used | **GNU Affero General Public License (AGPL)** |
| Alternative not used | Swiss Ephemeris Professional License |
| Upstream | <https://www.astro.com/swisseph/> |

Optional high-precision ephemeris data files (`.se1`) are **not** redistributed here.
Set `EPHE_PATH` in `calc-engine` if you supply your own; otherwise the library may use the
built-in Moshier ephemeris for a limited date range.

## 2. Other AGPL libraries (calc-engine)

| Package | Import | Licence | Role |
| --- | --- | --- | --- |
| `kerykeion` | `kerykeion` | AGPL-3.0 | Western natal chart and synastry |
| `PyJHora` | `jhora` | AGPL-3.0 | Optional Vedic backend (`VEDIC_PROVIDER=pyhora`) |
| `drik-panchanga` | `panchanga` | AGPL-3.0-or-later | Panchang and choghadiya civil-day limbs |

Only these modules import AGPL library roots directly: `calc-engine/app/services/ephemeris.py`
(`swisseph`), `western.py` (`kerykeion`), `pyhora.py` (`jhora`), `panchang.py` (`panchanga`).

## 3. Bundled permissive code

| Component | Licence | Path |
| --- | --- | --- |
| Vedic helpers (tables, dasha and divisional math from longitudes), from `rsaisankalp/vedic-jyotish-api` | MIT | `calc-engine/vendor/vedic_jyotish/` (see `LICENSE` and `NOTICE.txt` there) |

## 4. calc-engine runtime dependencies (Python)

Direct dependencies from `calc-engine/pyproject.toml` (73 packages locked in `poetry.lock`
including transitive and dev tools):

| Package | Licence |
| --- | --- |
| fastapi | MIT |
| uvicorn | BSD-3-Clause |
| pydantic, pydantic-settings | MIT |
| pysweph | AGPL (Swiss Ephemeris AGPL option) — see section 1 |
| kerykeion | AGPL-3.0 — see section 2 |
| PyJHora | AGPL-3.0 — see section 2 |
| drik-panchanga | AGPL-3.0-or-later — see section 2 |
| tzdata | Apache-2.0 |
| numpy | BSD-3-Clause |
| geocoder | MIT |
| timezonefinder | MIT |
| geopy | MIT |
| python-dateutil | Apache-2.0 OR BSD-3-Clause |

Dev tools (not shipped in the service image): pytest (MIT), httpx (BSD-3-Clause),
ruff (MIT), mypy (MIT), pre-commit (MIT).

## 5. api runtime dependencies (Python)

Direct dependencies from `api/pyproject.toml` (114 packages locked in `poetry.lock`
including transitive and dev tools). The API does not import any AGPL calculation
library; it calls `calc-engine` over HTTP.

| Package | Licence |
| --- | --- |
| fastapi | MIT |
| uvicorn | BSD-3-Clause |
| pydantic, pydantic-settings | MIT |
| email-validator | Unlicense |
| sqlalchemy | MIT |
| asyncpg | Apache-2.0 |
| alembic | MIT |
| httpx | BSD-3-Clause |
| redis | MIT |
| tzdata | Apache-2.0 |
| psycopg2 | LGPL-3.0-or-later (with OpenSSL exception) |
| geopy | MIT |
| timezonefinder | MIT |
| slowapi | MIT |
| rq | BSD-2-Clause |
| rq-scheduler | MIT |

Dev and test tools (not shipped in the service image): pytest, pytest-asyncio, respx,
ruff, mypy, pre-commit, aiosqlite, fakeredis, schemathesis — permissive licences
(MIT / BSD / Apache-2.0).

## 6. frontend dependencies (npm)

Direct dependencies from `frontend/package.json`:

| Package | Licence | Type |
| --- | --- | --- |
| next | MIT | runtime |
| react, react-dom | MIT | runtime |
| @tanstack/react-query | MIT | runtime |
| gray-matter | MIT | runtime |
| next-mdx-remote | MPL-2.0 | runtime |
| remark-gfm | MIT | runtime |
| server-only | MIT | runtime |
| @microsoft/clarity | MIT | runtime |
| @emnapi/core, @emnapi/runtime | MIT | optional |
| typescript | Apache-2.0 | dev |
| eslint, eslint-config-next | MIT | dev |
| tailwindcss, postcss, autoprefixer | MIT | dev |
| playwright | Apache-2.0 | dev |
| wrangler | MIT OR Apache-2.0 | dev |
| rclone.js | MIT | dev |
| @types/node, @types/react, @types/react-dom | MIT | dev |

Licence summary of all 686 entries in `frontend/package-lock.json` (direct and
transitive, including platform-specific optional binaries):

| Licence | Packages |
| --- | --- |
| MIT | 553 |
| Apache-2.0 | 50 |
| ISC | 26 |
| LGPL-3.0-or-later | 20 |
| BSD-2-Clause | 10 |
| BSD-3-Clause | 6 |
| Apache-2.0 AND LGPL-3.0-or-later | 6 |
| MIT OR Apache-2.0 | 4 |
| Apache-2.0 AND LGPL-3.0-or-later AND MIT | 2 |
| CC0-1.0 | 2 |
| MPL-2.0 | 2 |
| BlueOak-1.0.0, Python-2.0, CC-BY-4.0, 0BSD, MIT OR CC0-1.0 | 1 each |

Notable non-permissive or attribution licences:

- `@img/sharp-libvips-*` and `@img/sharp-*` platform binaries (LGPL-3.0-or-later, some
  combined with Apache-2.0 / MIT): optional image tooling pulled in by Next.js; dynamically
  loaded native libraries.
- `next-mdx-remote` and `axe-core` (dev, via eslint plugins): MPL-2.0 (file-level copyleft).
- `caniuse-lite`: CC-BY-4.0 (browser support data, Alexis Deveria / caniuse.com).

## 7. Data

- `frontend/public/data/places.json` (sample here; full index in production) is derived
  from [GeoNames](https://www.geonames.org/) data, licensed CC BY 4.0.
- Fonts (Inter, Newsreader, JetBrains Mono) are loaded through `next/font/google` and are
  licensed under the SIL Open Font License 1.1.
