#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
exec poetry run schemathesis run \
  http://localhost:8001/openapi.json \
  --experimental=openapi-3.1 \
  --checks all \
  --hypothesis-max-examples=50
