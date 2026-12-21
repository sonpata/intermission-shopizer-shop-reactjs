#!/usr/bin/env bash
# Smoke test: starts (or targets) the storefront and runs the Playwright tests.
#
#   scripts/smoke-test.sh [--dev | --prod | --url URL]
#
#   --dev      start the dev server with ./frontend start, test, then ./frontend stop
#              (only if this script started it)
#   --prod     build into a temp dir (or use SMOKE_BUILD_DIR), serve it statically
#              with SPA fallback on a free port, test, stop the server
#   --url URL  test an already-running server
#
# The backend is mocked with Playwright route interception (tests/smoke/fixtures).
# If a real backend answers at APP_BASE_URL (from .env), a second, unmocked test
# is run as well; if not, that is reported and is NOT a failure. The backend counts
# as reachable only if GET <base>/actuator/health/ping succeeds with a JSON body
# containing "status":"UP" (Shopizer actuator). Any other server answering on that
# origin (e.g. the storefront's SPA fallback) does not count. The real-backend check
# is also skipped when the backend has the same origin as the URL under test.
#
# SMOKE_BACKEND_URL (optional) overrides APP_BASE_URL from .env for that probe.
# Exit code is non-zero if the mocked smoke test fails.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

MODE=""
URL=""
case "${1:-}" in
  --dev)  MODE=dev ;;
  --prod) MODE=prod ;;
  --url)  MODE=url; URL="${2:-}"; [[ -n "$URL" ]] || { echo "--url needs a URL" >&2; exit 2; } ;;
  *) echo "Usage: scripts/smoke-test.sh [--dev | --prod | --url URL]" >&2; exit 2 ;;
esac

STARTED_DEV=0
SERVER_PID=""
TMP_BUILD=""

cleanup() {
  if [[ "$STARTED_DEV" == 1 ]]; then
    ./frontend stop || true
  fi
  if [[ -n "$SERVER_PID" ]]; then
    kill -TERM -- "-$SERVER_PID" 2>/dev/null || kill -TERM "$SERVER_PID" 2>/dev/null || true
  fi
  if [[ -n "$TMP_BUILD" ]]; then
    rm -rf "$TMP_BUILD"
  fi
}
trap cleanup EXIT

wait_for() { # url, seconds
  local i
  for ((i = 0; i < $2; i++)); do
    if curl -sf -o /dev/null "$1"; then return 0; fi
    sleep 1
  done
  return 1
}

free_port() {
  node -e 'const s=require("net").createServer().listen(0,"127.0.0.1",()=>{console.log(s.address().port);s.close()})'
}

case "$MODE" in
  dev)
    PORT="${PORT:-3000}"
    export PORT
    if ./frontend status >/dev/null 2>&1; then
      echo "Dev server already running; will not stop it afterwards."
    else
      STARTED_DEV=1
      ./frontend start
    fi
    URL="http://localhost:$PORT"
    wait_for "$URL" 60 || { echo "Dev server not reachable at $URL" >&2; exit 1; }
    ;;
  prod)
    if [[ -n "${SMOKE_BUILD_DIR:-}" ]]; then
      BUILD_DIR="$SMOKE_BUILD_DIR"
    else
      TMP_BUILD="$(mktemp -d)"
      BUILD_DIR="$TMP_BUILD"
      echo "Building into $BUILD_DIR ..."
      BUILD_PATH="$BUILD_DIR" npm run build
    fi
    # Runtime config: public/env-config.js is copied by the build; otherwise
    # generate it from .env exactly like env.sh does.
    if [[ ! -f "$BUILD_DIR/env-config.js" ]]; then
      if [[ -f public/env-config.js ]]; then
        cp public/env-config.js "$BUILD_DIR/env-config.js"
      else
        (cd "$BUILD_DIR" && cp "$ROOT/.env" .env && bash "$ROOT/env.sh" && rm -f .env)
      fi
    fi
    # SR-10: debug logging from app code must not be in the production bundle.
    if grep -rqE "cookie !!!|Cart parameters" "$BUILD_DIR/assets"; then
      echo "Production bundle still contains debug console.log output (cookie !!! / Cart parameters)" >&2
      exit 1
    fi
    mkdir -p "$ROOT/.frontend"
    PORT="$(free_port)"
    echo "Serving $BUILD_DIR on port $PORT (SPA fallback) ..."
    setsid npx --yes serve -s "$BUILD_DIR" -l "$PORT" >"$ROOT/.frontend/smoke-serve.log" 2>&1 < /dev/null &
    SERVER_PID=$!
    URL="http://localhost:$PORT"
    wait_for "$URL" 60 || { echo "Static server not reachable at $URL"; cat "$ROOT/.frontend/smoke-serve.log"; exit 1; }
    ;;
esac

export SMOKE_BASE_URL="$URL"
echo "Smoke testing $URL (mocked backend)"
STATUS=0
npx playwright test tests/smoke/smoke.spec.js || STATUS=$?

# Security headers (only when the target is served by nginx, e.g. the container image)
if [[ "${SMOKE_EXPECT_HEADERS:-}" == 1 ]]; then
  npx playwright test tests/smoke/headers.spec.js || STATUS=$?
fi

# Real backend (optional)
origin_of() { printf '%s' "$1" | sed -E 's#^(https?://[^/]+).*#\1#'; }
backend_is_up() { # base URL; succeeds only for a Shopizer-style {"status":"UP"} answer
  local body
  body="$(curl -sf -m 3 "$1/actuator/health/ping")" || return 1
  printf '%s' "$body" | grep -Eq '"status"[[:space:]]*:[[:space:]]*"UP"'
}
BACKEND_URL="${SMOKE_BACKEND_URL:-$(grep -E '^APP_BASE_URL=' .env | head -n1 | cut -d= -f2- | tr -d '\r')}"
REAL_BACKEND_UP=0
SKIP_WHY=""
if [[ -z "$BACKEND_URL" ]]; then
  SKIP_WHY="APP_BASE_URL unset"
elif [[ "$(origin_of "$BACKEND_URL")" == "$(origin_of "$URL")" ]]; then
  SKIP_WHY="same origin as the URL under test ($URL)"
elif backend_is_up "$BACKEND_URL"; then
  REAL_BACKEND_UP=1
fi
if [[ "$REAL_BACKEND_UP" == 1 ]]; then
  echo "Real backend at $BACKEND_URL is reachable: running unmocked test"
  if SMOKE_REAL_BACKEND=1 npx playwright test tests/smoke/real-backend.spec.js; then
    echo "Real backend test: PASSED"
  else
    echo "Real backend test: FAILED (reported only; exit code reflects the mocked test)"
  fi
elif [[ -n "$SKIP_WHY" ]]; then
  echo "Real backend at ${BACKEND_URL:-<unset>} not checked: $SKIP_WHY: skipped (not a failure)"
else
  echo "Real backend at ${BACKEND_URL} not reachable: skipped (not a failure)"
fi

if [[ "$STATUS" -ne 0 ]]; then
  echo "SMOKE TEST FAILED (mocked backend)" >&2
else
  echo "SMOKE TEST PASSED (mocked backend)"
fi
exit "$STATUS"
