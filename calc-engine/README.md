# Inner Light calculation service

**License: [AGPL-3.0-or-later](./LICENSE)** · Part of the Inner Light monorepo (see the [root README](../README.md)).

HTTP calculation service that wraps **Swiss Ephemeris** (via `pysweph`) and related
AGPL astrology libraries. It exists so other programs can request planetary positions,
Vedic charts, Western natal/synastry charts, and panchang over HTTP without linking
those libraries into a separate product process.

Swiss Ephemeris is used under the **AGPL option** published by **Astrodienst AG**
(authors Dieter Koch and Alois Treindl). See [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md).

## AGPL dependencies

| Package | Import name | License |
| --- | --- | --- |
| `pysweph` | `swisseph` | Swiss Ephemeris dual license — **AGPL option** |
| `kerykeion` | `kerykeion` | AGPL-3.0 |
| `PyJHora` | `jhora` | AGPL-3.0 |
| `drik-panchanga` | `panchanga` | AGPL-3.0-or-later |

## What this folder is

- A standalone FastAPI service (`uvicorn app.main:app`)
- Calculation routes under `/internal/v1/...` plus `GET /health`
- Source for operators who run the same calculation binaries we run

The website (`../frontend`) and the application API (`../api`) live in the same
monorepo and are published under the same licence. The API calls this service over
HTTP. Editorial content and brand assets are not part of the published source.

## Run locally

Python 3.11+.

```bash
cp .env.example .env   # optional: EPHE_PATH, VEDIC_PROVIDER, NODE_MODE
poetry install
poetry run uvicorn app.main:app --reload --port 8000
```

Docker (development):

```bash
docker compose up --build
```

## API surface

| Method | Path | Backend |
| --- | --- | --- |
| `GET` | `/health` | Readiness probe through all providers |
| `POST` | `/internal/v1/western/positions` | Swiss Ephemeris (`pysweph`) |
| `POST` | `/internal/v1/western/natal-chart` | kerykeion |
| `POST` | `/internal/v1/western/synastry` | kerykeion |
| `GET` | `/internal/v1/panchang` | drik-panchanga + Swiss Ephemeris |
| `GET` | `/internal/v1/panchang/choghadiya` | same |
| `GET` | `/internal/v1/panchang/moon-visibility` | same + SE horizon angles |
| `POST` | `/internal/v1/vedic/kundli` | vendored MIT helpers + SE, or PyJHora |
| `POST` | `/internal/v1/vedic/dasha` | same |
| `POST` | `/internal/v1/vedic/guna-milan` | MIT Ashta Koota tables + Moon from Vedic provider |

## Tests

```bash
poetry run pytest
poetry run ruff check app tests
poetry run mypy
```

AGPL import isolation is enforced by `tests/test_agpl_isolation.py`.

## Attribution

Calculations use the Swiss Ephemeris © Astrodienst AG. Names of the authors or of
Astrodienst must not be used to promote derived products except as required for
license and attribution notices.
