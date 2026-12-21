# Validation record (experiment/cascade)

Environment: Node v20.20.2, npm 10.8.2, Linux container (non-root uid 1000). Docker and the az CLI are not installed here (no daemon; no CAP_SYS_ADMIN). Bicep CLI 0.50.24 and hadolint 2.17.0 were run from the scratchpad. Scratch logs are under `/tmp/claude-1000/s/265625361553/scratchpad/`.

Commits on the branch (`git log main..HEAD --oneline`):

```
1e16008 2.4: Security review and fixes
ebfff3a 3.2: Bicep for Azure Container Apps in infra/
e4ba65a 3.1: Multi-stage Dockerfile with non-root nginx on 8080
d4a997a 2.3: Fix remaining vulnerable dependencies (npm audit: 0)
d407f10 2.1: Remove unused dependencies and dead imports
9db15e6 1.7: Record class-component sweep (no code changes needed)
273fdd6 1.4: Move the store to Redux Toolkit configureStore and react-redux 9
5f676ef 1.3: Upgrade to React Router 7
892cd12 2.2: Replace react-id-swiper with swiper 12 (swiper/react)
4a8d3b7 1.2: Upgrade to React 19 and replace libraries that break on it
a586952 1.6: Upgrade axios to 1.22 behind a dedicated instance in webService.js
ac03457 1.5: Upgrade to Bootstrap 5.3 and react-bootstrap 2.10
beb28c8 1.1: Replace react-scripts with Vite 7 and Jest with Vitest
b1d5d05 0.3: Add baseline Jest/RTL suite and Playwright smoke test
e5ad0c3 0.2: Record pre-migration baseline in docs/migration/baseline.md
d7086fb 0.1: Switch devcontainer to Node 20 and ignore build/
```

## Results

| # | Step | Command | Exit | Key result |
|---|------|---------|------|------------|
| 1 | Versions | `node -v; npm -v` | 0 | v20.20.2 / 10.8.2 |
| 2 | Install | `npm ci` (no flags) | 0 | added 272 packages, audited 273; 1 deprecation notice (`react-load-script@0.0.6`, abandoned); 0 vulnerabilities |
| 3 | Build | `npm run build` | 0 | `✓ 660 modules transformed`, built in 3.44s. No Vite chunk-size or esbuild warnings. See warning breakdown below |
| 4 | Unit tests | `CI=true npm test` (vitest run) | 0 | 18 files passed, 78 tests passed |
| 5a | Audit (prod) | `npm audit --omit=dev` | 0 | found 0 vulnerabilities |
| 5b | Audit (all) | `npm audit` | 0 | found 0 vulnerabilities |
| 6 | Dev server via wrapper | `./frontend start`; `curl -sf http://localhost:3000/ | head -c 200`; `./frontend stop` | 0 / 0 / 0 | Started, served the Vite index.html (`<!DOCTYPE html>`), then stopped; `frontend status` afterwards reports not running |
| 7a | Smoke, dev | `scripts/smoke-test.sh --dev` | 0 | 6 passed (home, category, product, cart, login, checkout). Real backend line: `Real backend at http://localhost:8080 not reachable: skipped (not a failure)` |
| 7b | Smoke, prod | `scripts/smoke-test.sh --prod` | 0 | 6 passed. Same real-backend line |
| 8 | nginx, container-equivalent | see section below | 0 | Headers, routes, env-config and smoke (incl. 3 header tests) all pass |
| 9 | Dockerfile lint | `hadolint Dockerfile` | 0 | No findings |
| 10a | Bicep build | `bicep build infra/main.bicep --stdout` | 0 | no output |
| 10b | Bicep lint | `bicep lint infra/main.bicep` | 0 | no output (no findings) |
| 10c | Bicep params | `bicep build-params infra/main.bicepparam --stdout` | 0 | no output |
| 10d | Params JSON | `node -e "JSON.parse(...)"` on `infra/main.parameters.json` | 0 | valid JSON |
| 10e | Param names | script comparing `parameters` keys with `param` declarations in `infra/main.bicep` | - | 12 JSON parameters, all declared in the Bicep file. Mismatches: none |
| 11 | Tools | `which docker az` | 1 | Neither is installed. Docker build/run and `az bicep build` were not run |
| 12 | Real backend | `curl -s -m 3 http://localhost:8080/actuator/health/ping` | 7 | Connection refused. Backend not reachable (expected) |

### Step 3 warning breakdown

`npm run build` printed **20 Sass deprecation warnings** and then `WARNING: 343 repetitive deprecation warnings omitted.` Sass shows only the first 20, so 363 deprecation warnings were emitted in total. Among the 20 shown:

- `[import]`: 5. "Sass @import rules are deprecated and will be removed in Dart Sass 3.0.0."
- `[if-function]`: 5. "The Sass if() syntax is deprecated in favor of the modern CSS syntax."
- `[global-builtin]`: 5. "Global built-in functions are deprecated and will be removed in Dart Sass 3.0.0."
- `[color-functions]`: 5 (color-function deprecation).

Non-Sass warnings: none. The only other output is `Run in verbose mode to see all warnings.`, which Sass prints with the omitted-count line.

### Step 4 test output

```
Test Files  18 passed (18)
Tests       78 passed (78)
```

### Step 7 probe logic (scripts/smoke-test.sh real-backend check)

The probe was changed so the real backend counts as reachable only if `GET <base>/actuator/health/ping` returns 2xx with a body matching `"status"\s*:\s*"UP"`. A same-origin backend is skipped. `SMOKE_BACKEND_URL` overrides `APP_BASE_URL`. Test runs were against the dev server with `--url http://localhost:3000`:

| Case | Setup | Result |
|------|-------|--------|
| 1 | Nothing on :8080 | `not reachable: skipped (not a failure)`, exit 0 |
| 2 | Node server returning 200 `text/html` for every path, on :8091 | `not reachable: skipped (not a failure)`, exit 0 |
| 3 | Node server returning `{"status":"UP"}` on `/actuator/health/ping`, on :8092 | `is reachable: running unmocked test`. The real-backend test failed, as expected for a fake backend, and was reported only. Exit 0 |
| 4 | Backend URL equal to the tested URL (:3000) | `not checked: same origin as the URL under test (...): skipped (not a failure)`, exit 0 |

Case 2 is the false positive the change fixes. The old probe (`curl -s` with no `-f`) treated any HTTP response as reachable.

### Step 8 production image equivalent (nginx, non-root)

Steps run:

1. `BUILD_PATH=<scratch>/web/html npm run build` (exit 0).
2. `APP_BASE_URL=http://localhost:9999 ENV_FILE= sh env.sh env.defaults <scratch>/web/html/env-config.js` (exit 0). The file contains `APP_BASE_URL: "http://localhost:9999"`.
3. Copied `conf/` to `<scratch>/web/nginx-prefix/` and copied `/etc/nginx/mime.types` alongside, because `nginx.conf` includes it. Only `/etc/nginx` and `/usr/share/nginx/html` were rewritten by sed.
4. `nginx -t -p <prefix> -c <prefix>/nginx.conf`: exit 0 (`syntax is ok`, `test is successful`).
5. Started nginx as uid 1000 on 8080 (port was free). Stopped by sending QUIT to the pid from `/tmp/nginx.pid` (98221). Confirmed stopped.

Results:

- `GET /healthz`: 200, body `ok`.
- `GET /`: 200. Headers: `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `X-Frame-Options: SAMEORIGIN`, `Content-Security-Policy: object-src 'none'; base-uri 'self'; frame-ancestors 'self'`, `Strict-Transport-Security`, `Permissions-Policy`, `Cache-Control: no-store`.
- `/category/x`, `/product/y`, `/cart`, `/login`, `/checkout`: all 200.
- `HEAD /env-config.js`: 200, `Cache-Control: no-store`. Body contains `APP_BASE_URL: "http://localhost:9999"`.
- `SMOKE_API_ORIGIN=http://localhost:9999 SMOKE_EXPECT_HEADERS=1 scripts/smoke-test.sh --url http://localhost:8080`: exit 0. Mocked smoke 6 passed, header tests 3 passed. Real-backend line: `not checked: same origin as the URL under test (http://localhost:8080)`.

nginx printed `[alert] could not open error log file: /var/log/nginx/error.log (13: Permission denied)` at startup. That comes from the nginx binary's compiled-in default log path, which is opened before the config is read. It does not affect the run, and the config's own `error_log /dev/stderr` is in effect afterwards. Nothing else ran on the port, and the scratch copy of the config was never installed anywhere.

## Not validated in this environment

| Item | Why | Command for you to run |
|------|-----|------------------------|
| Docker image build | No Docker daemon | `docker build -t shopizer-shop:local .` |
| Container run | No Docker daemon | `docker run --rm -d --name shop -p 8080:8080 -e APP_BASE_URL=http://localhost:9999 shopizer-shop:local` |
| Container health endpoint | No Docker daemon | `curl -f http://localhost:8080/healthz` |
| Image runs as non-root | No Docker daemon | `docker inspect --format '{{.Config.User}}' shopizer-shop:local` (expect `101:101`) |
| Docker HEALTHCHECK | No Docker daemon | `docker inspect --format '{{.State.Health.Status}}' shop` (after about 30 s, expect `healthy`) |
| Smoke test against container | No Docker daemon | `SMOKE_API_ORIGIN=http://localhost:9999 SMOKE_EXPECT_HEADERS=1 scripts/smoke-test.sh --url http://localhost:8080` |
| Cleanup | - | `docker rm -f shop` |
| Azure Bicep build via az | az CLI not installed | `az bicep build --file infra/main.bicep` |
| Azure what-if | No az CLI, no Azure access | `az deployment group what-if -g <rg> -f infra/main.bicep -p infra/main.parameters.json -p appBaseUrl=<backend-url>` |
| Real backend run | Shopizer backend not running here (step 12: connection refused) | Start the Shopizer backend on :8080, then `scripts/smoke-test.sh --dev`. The real-backend test should run and report its result |

The Bicep CLI was run (step 10) because it runs standalone. Only `az bicep build` was not run, since `az` is missing.
