FROM python:3.12-slim-bookworm AS builder

ENV POETRY_VERSION=2.3.4 \
    POETRY_VIRTUALENVS_IN_PROJECT=true \
    POETRY_NO_INTERACTION=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PIP_NO_CACHE_DIR=1

RUN apt-get update \
    && apt-get install -y --no-install-recommends build-essential gcc libpq-dev \
    && rm -rf /var/lib/apt/lists/* \
    && pip install "poetry==${POETRY_VERSION}"

WORKDIR /app

COPY pyproject.toml poetry.lock* ./
RUN poetry install --without dev --no-root --no-ansi

COPY app ./app
COPY alembic.ini ./
RUN poetry install --without dev --no-ansi


FROM python:3.12-slim-bookworm AS runtime

ARG ENTRYPOINT_MODE=web

RUN useradd --create-home --uid 1000 --shell /usr/sbin/nologin appuser

WORKDIR /app

COPY --from=builder /app/.venv /app/.venv
COPY --from=builder /app/app /app/app
COPY --from=builder /app/alembic.ini /app/alembic.ini
COPY docker-entrypoint.sh /app/docker-entrypoint.sh

RUN chmod +x /app/docker-entrypoint.sh \
    && chown appuser:appuser /app/docker-entrypoint.sh

ENV PATH="/app/.venv/bin:$PATH" \
    PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PYTHONPATH=/app \
    ENTRYPOINT_MODE=${ENTRYPOINT_MODE}

USER appuser

EXPOSE 8000

# Web: GET /health. Worker does not bind :8000, so the check is a no-op.
HEALTHCHECK --interval=30s --timeout=30s --start-period=45s --retries=3 \
    CMD ["python", "-c", "import os, sys, urllib.request; sys.exit(0) if os.environ.get('ENTRYPOINT_MODE', 'web') != 'web' else urllib.request.urlopen('http://127.0.0.1:8000/health', timeout=25)"]

ENTRYPOINT ["/app/docker-entrypoint.sh"]
