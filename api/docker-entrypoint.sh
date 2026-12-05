#!/bin/sh
set -eu

# Compose services (e.g. migrate) pass a command; run it instead of web/worker.
if [ "$#" -gt 0 ]; then
  exec "$@"
fi

mode="${ENTRYPOINT_MODE:-web}"

case "${mode}" in
  web)
    extra=""
    if [ "${UVICORN_RELOAD:-}" = "1" ] || [ "${UVICORN_RELOAD:-}" = "true" ]; then
      extra="--reload"
    fi
    timeout="${UVICORN_TIMEOUT_GRACEFUL_SHUTDOWN:-25}"
    # shellcheck disable=SC2086
    exec uvicorn app.main:app --host 0.0.0.0 --port 8000 \
      --timeout-graceful-shutdown "${timeout}" ${extra}
    ;;
  worker)
    exec python -m app.worker
    ;;
  *)
    echo "unknown ENTRYPOINT_MODE=${mode} (expected web or worker)" >&2
    exit 1
    ;;
esac
