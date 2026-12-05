# Inner Light API

**License: AGPL-3.0-or-later** (see the [root LICENSE](../LICENSE)). Part of the Inner Light monorepo; see the [root README](../README.md).

Product FastAPI for Inner Light: public `/api/v1` routes, Postgres persistence, Redis cache, and an RQ worker in the **same codebase**.

Calculation libraries stay behind the calculation service in [`../calc-engine`](../calc-engine). This service talks to that process only through `app/clients/calc_engine.py`.

## Processes

| Entrypoint | Command | Role |
| --- | --- | --- |
| Web | `uvicorn app.main:app` | HTTP API |
| Worker | `python -m app.worker` | RQ jobs (`charts`, `newsletter`, `default`) |

They share models, the calc-engine client, settings, and job functions. That is why the worker is not a second repository.

## API

| Method | Path |
| --- | --- |
| `GET` | `/health` |
| `POST` | `/api/v1/astrology/western/positions` |
| `POST` | `/api/v1/astrology/western/birth-chart` |
| `POST` | `/api/v1/astrology/western/synastry` |
| `POST` | `/api/v1/astrology/western/profiles` |
| `GET` | `/api/v1/astrology/western/profiles/{id}` |
| `POST` | `/api/v1/astrology/vedic/kundli` |
| `POST` | `/api/v1/astrology/vedic/dasha` |
| `POST` | `/api/v1/astrology/vedic/synastry/guna-milan` |
| `POST` | `/api/v1/astrology/charts` |
| `GET` | `/api/v1/panchang` |
| `GET` | `/api/v1/panchang/choghadiya` |
| `POST` | `/api/v1/numerology/life-path` |
| `POST` | `/api/v1/numerology/profile` |
| `POST` | `/api/v1/numerology/personal-day` |
| `POST` | `/api/v1/newsletter/subscribe` |
| `POST` | `/api/v1/newsletter/unsubscribe` |

`GET /health` probes Postgres, Redis, and calc-engine. HTTP 200 means every check is `ok`; 503 otherwise.

`POST /api/v1/astrology/vedic/kundli` returns the D1 chart plus a sign-only `d9` Navamsha object (`lagna.sign` and nine `{name, sign}` grahas). D9 is computed from the same D1 longitudes as `grahas`, including Rahu/Ketu under calc-engine `NODE_MODE` (default mean). It is omitted when birth time is unknown. Each D1 graha may include `dignity`: `exalted`, `debilitated`, `own_sign`, or omitted.

`POST /api/v1/astrology/vedic/dasha` returns Vimshottari mahadasha periods, each with nested `antardasha`, each of those with nested `pratyantardasha`. Sub-period starts are relative to the true back-dated mahadasha start (nakshatra balance), not to birth.

`POST /api/v1/astrology/vedic/synastry/guna-milan` is Ashta Koota / 36-point Guna Milan from both Moons (`person_a` = groom, `person_b` = bride). It is a separate route from `POST /api/v1/astrology/western/synastry`, which is Western natal aspects. Both people need a known birth time (HTTP 422 otherwise). The response includes the eight koota scores, the Sarva Guna total, and an explicit `nadi_dosha` flag — classical practice treats same-Nadi as a dealbreaker even when the total is high. Cancellations are not auto-applied.

Creating a birth profile loads a western natal chart from calc-engine, then writes **`birth_profiles` and `birth_charts` in one `session.begin()` transaction** via repositories (routes never receive a SQLAlchemy session). `vedic_status` is set to `pending` and a Vedic kundli is enqueued on the `charts` queue. `GET /api/v1/astrology/western/profiles/{id}` returns that status (`pending` / `ready` / `failed`) so clients can distinguish an unfinished job from a missing chart. Failures are logged on the worker; they are not swallowed.

## Local run

Python 3.11+. Copy `.env.example` to `.env`. Postgres and Redis must be reachable.

```bash
poetry install
poetry run alembic upgrade head
poetry run uvicorn app.main:app --reload --port 8001
poetry run python -m app.worker
```

### Docker (this repo, development only)

```bash
docker compose up --build
```

`docker-compose.yml` is **local dev only**. It runs Postgres, Redis, the API (port 8001), and the worker. Default `CMD` in the image is uvicorn; the worker service overrides it with `python -m app.worker`. Production compose is maintained outside this repository (see `../docs/DEPLOY_SYNC.md`).

## Tests and hooks

Default pytest excludes live integration tests (they need a running stack).

```bash
poetry run pytest
poetry run ruff check app tests
poetry run ruff format --check app tests
poetry run mypy
pre-commit install
```

### Pre-push (required)

Run this, and only this, before every push:

```bash
bash scripts/verify_all.sh
```

(`make verify` is the same command.) It tears the stack down, brings a fresh one up, and stops at the first failure:

1. `docker compose down -v` — truly fresh volumes
2. `docker compose up --build -d --wait` — API :8001 plus **calc-engine** (`../calc-engine`) on :8000
3. `poetry run pytest` — fast unit/component suite
4. `poetry run pytest tests/integration -m integration` — plumbing (geocode, cache, worker, 429, circuit breaker)
5. `poetry run pytest tests/integration/test_known_answers.py -m integration` — the astrology itself is right
6. `bash scripts/fuzz_test.sh` — nothing crashes on adversarial OpenAPI input

The monorepo GitHub Actions workflow (`../.github/workflows/ci.yml`) runs `poetry install`, `ruff check`, `mypy` and unit tests for this folder on every push and pull request. A non-zero exit fails the workflow. Production deployment is described in [`../docs/DEPLOY_SYNC.md`](../docs/DEPLOY_SYNC.md).

That is the correctness gate, layered:

| Suite | What it proves |
| --- | --- |
| `scripts/fuzz_test.sh` (Schemathesis) | Nothing crashes. `--checks all`, 50 examples per operation against `http://localhost:8001/openapi.json`. |
| `tests/integration/test_full_flow.py` | The plumbing works (journeys, Redis, worker, rate limit, circuit breaker). |
| `tests/integration/test_known_answers.py` | The astrology is right: live public-API calls, not calc-engine. Natal charts (J2000 / Einstein-Ulm / Apollo 11 from the byte-copied `charts.json`), Chennai 1996-12-07 kundli/dasha, Bengaluru/New Delhi panchang (byte-copied calc-engine almanac reference), and hand-verified numerology profiles. Signs/nakshatra/lord/numerology integers match exactly; longitudes within 0.01°; sunrise within the documented ±12–15 min panchang slack. |

Schemathesis does not prove answers are astronomically correct. The flow suite does not either. Known-answers is the only layer that does.

### Live integration journeys (plumbing only)

Requires the API stack and calc-engine already up:

```bash
poetry run pytest tests/integration -m integration
```

That walk covers location search, birth-chart (known and unknown time), profile creation plus polling until a Vedic chart is persisted, dasha 422 without a birth time, panchang Redis caching (checked with `redis-cli`), a 429 after 330 rate-limited requests, and calc-engine circuit-breaker behaviour when that service is stopped and restarted.
