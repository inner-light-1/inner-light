#!/usr/bin/env bash
# Run this, and only this, before every push.
# Stops at the first failing stage and prints a pass/fail summary.
set -u
cd "$(dirname "$0")/.."
API_ROOT="$(pwd)"
CALC_ROOT="$(cd "$API_ROOT/../calc-engine" 2>/dev/null && pwd || true)"

STAGE_DOWN="docker compose down -v"
STAGE_UP="docker compose up --build -d --wait"
STAGE_UNIT="poetry run pytest"
STAGE_FLOW="poetry run pytest tests/integration -m integration"
STAGE_KNOWN="poetry run pytest tests/integration/test_known_answers.py -m integration"
STAGE_FUZZ="bash scripts/fuzz_test.sh"
SKIP_FUZZ="${SKIP_FUZZ:-0}"

ALL_STAGES=(
  "$STAGE_DOWN"
  "$STAGE_UP"
  "$STAGE_UNIT"
  "$STAGE_FLOW"
  "$STAGE_KNOWN"
  "$STAGE_FUZZ"
)

PASSED=()
FAILED=""
SKIPPED=()
CURRENT_INDEX=0

remaining_after() {
  local idx="$1"
  local i
  SKIPPED=()
  for ((i = idx + 1; i < ${#ALL_STAGES[@]}; i++)); do
    SKIPPED+=("${ALL_STAGES[$i]}")
  done
}

print_summary() {
  echo ""
  echo "===== verify_all summary ====="
  local name
  for name in "${PASSED[@]+"${PASSED[@]}"}"; do
    printf "  PASS  %s\n" "$name"
  done
  if [[ -n "$FAILED" ]]; then
    printf "  FAIL  %s\n" "$FAILED"
  fi
  for name in "${SKIPPED[@]+"${SKIPPED[@]}"}"; do
    printf "  SKIP  %s\n" "$name"
  done
  if [[ -z "$FAILED" ]]; then
    echo "All stages passed."
  else
    echo "Stopped at: $FAILED"
  fi
}

fail_stage() {
  FAILED="$1"
  remaining_after "$CURRENT_INDEX"
  echo "FAILED: $FAILED"
  print_summary
  exit 1
}

run_stage() {
  local name="$1"
  shift
  echo ""
  echo "========== $name =========="
  if "$@"; then
    echo "OK: $name"
    PASSED+=("$name")
    CURRENT_INDEX=$((CURRENT_INDEX + 1))
  else
    fail_stage "$name"
  fi
}

wait_http_200() {
  local url="$1"
  local label="$2"
  local attempts="${3:-60}"
  local i
  for ((i = 1; i <= attempts; i++)); do
    if poetry run python - "$url" <<'PY'
import sys
import httpx

url = sys.argv[1]
try:
    response = httpx.get(url, timeout=2.0)
except httpx.RequestError:
    sys.exit(1)
sys.exit(0 if response.status_code == 200 else 1)
PY
    then
      echo "healthy: $label ($url)"
      return 0
    fi
    sleep 2
  done
  echo "$label did not become healthy at $url"
  return 1
}

stage_down() {
  echo "docker compose down -v  (api)"
  docker compose down -v || return 1
  if [[ -z "$CALC_ROOT" || ! -d "$CALC_ROOT" ]]; then
    echo "calc-engine not found next to api/ in the monorepo"
    return 1
  fi
  echo "docker compose down -v  (calc-engine)"
  docker compose -f "$CALC_ROOT/docker-compose.yml" --project-directory "$CALC_ROOT" down -v
}

stage_up() {
  if [[ -z "$CALC_ROOT" || ! -d "$CALC_ROOT" ]]; then
    echo "calc-engine not found next to api/ in the monorepo"
    return 1
  fi
  echo "docker compose up --build -d --wait  (calc-engine :8000)"
  docker compose -f "$CALC_ROOT/docker-compose.yml" --project-directory "$CALC_ROOT" \
    up --build -d --wait || \
    docker compose -f "$CALC_ROOT/docker-compose.yml" --project-directory "$CALC_ROOT" \
      up --build -d || return 1
  echo "docker compose up --build -d --wait  (api :8001)"
  docker compose up --build -d --wait || docker compose up --build -d || return 1
  wait_http_200 "http://localhost:8000/health" "calc-engine" 60 || return 1
  wait_http_200 "http://localhost:8001/health" "api" 60 || return 1
}

run_stage "$STAGE_DOWN" stage_down
run_stage "$STAGE_UP" stage_up
run_stage "$STAGE_UNIT" poetry run pytest
run_stage "$STAGE_FLOW" poetry run pytest tests/integration -m integration
run_stage "$STAGE_KNOWN" poetry run pytest tests/integration/test_known_answers.py -m integration
if [[ "$SKIP_FUZZ" == "1" ]]; then
  echo "SKIP: $STAGE_FUZZ (SKIP_FUZZ=1)"
  SKIPPED+=("$STAGE_FUZZ")
else
  run_stage "$STAGE_FUZZ" bash scripts/fuzz_test.sh
fi

print_summary
exit 0
