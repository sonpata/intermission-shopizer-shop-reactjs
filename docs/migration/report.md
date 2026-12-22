# Shopizer Shop (React) – Modernization report

Branch `experiment/cascade` (base `main`). Orchestrator: claude-opus-5-5. Subagents: Sonnet 5.5, Haiku 5.5, Opus 5.5. Nothing was pushed.

## Acceptance criteria

| # | Criterion | Result |
|---|---|---|
| 1 | `npm ci` on Node 20 without `--legacy-peer-deps` | **Met.** Node 20.20.2 / npm 10.8.2, 272 packages, exit 0 |
| 2 | `npm run build` with no errors | **Met.** Warnings: Sass deprecations only (see below) |
| 3 | `npm test` (CI=true) passes | **Met.** Vitest: 18 files, 78 tests (baseline suite from 0.3 kept green after every task) |
| 4 | `npm audit --omit=dev`: 0 high/critical | **Met.** 0 vulnerabilities of any severity (also 0 with dev deps) |
| 5 | Dev server + static prod build start; scripted smoke test passes | **Met.** `frontend start` serves :3000. `scripts/smoke-test.sh --dev` 6/6 and `--prod` 6/6, plus 6/6 and 3 header checks against the container nginx config. Real backend at http://localhost:8080 **not reachable**, so the real-backend run was skipped (not a failure) |
| 6 | `docker build` + Bicep validation | **Partly.** Bicep compiled and linted with bicep CLI 0.50.24. `docker build` and `az bicep build`: **not validated, tool unavailable in environment** (commands below) |

## What was done

`git log main..experiment/cascade --oneline` (oldest first):

```
d7086fb 0.1: Switch devcontainer to Node 20 and ignore build/
e5ad0c3 0.2: Record pre-migration baseline in docs/migration/baseline.md
b1d5d05 0.3: Add baseline Jest/RTL suite and Playwright smoke test
beb28c8 1.1: Replace react-scripts with Vite 7 and Jest with Vitest
ac03457 1.5: Upgrade to Bootstrap 5.3 and react-bootstrap 2.10
a586952 1.6: Upgrade axios to 1.22 behind a dedicated instance in webService.js
4a8d3b7 1.2: Upgrade to React 19 and replace libraries that break on it
892cd12 2.2: Replace react-id-swiper with swiper 12 (swiper/react)
5f676ef 1.3: Upgrade to React Router 7
273fdd6 1.4: Move the store to Redux Toolkit configureStore and react-redux 9
9db15e6 1.7: Record class-component sweep (no code changes needed)
d407f10 2.1: Remove unused dependencies and dead imports
d4a997a 2.3: Fix remaining vulnerable dependencies (npm audit: 0)
e4ba65a 3.1: Multi-stage Dockerfile with non-root nginx on 8080
ebfff3a 3.2: Bicep for Azure Container Apps in infra/
1e16008 2.4: Security review and fixes
98a2f5a 3.3: Validate build, container runtime and Bicep; fix backend probe
```

(The 3.4 commit, which also adds this report, comes after the ones above.)

- **Phase 0**:
  - Node 20 devcontainer.
  - Baseline in `docs/migration/baseline.md`.
  - Jest/RTL suite and a Playwright smoke test with mocked API (`tests/smoke/`, `scripts/smoke-test.sh`).
- **Phase 1**:
  - CRA → Vite 7 + Vitest. The `start`/`build`/`test` script names are kept, and `env-config.js` injection still works.
  - Bootstrap 5.3 + react-bootstrap 2.10, and axios 1.22 behind one instance.
  - React 19.3, including replacements for libraries that broke on it: native `<title>`/`<meta>`, react-toastify, a local breadcrumbs component, @vis.gl/react-google-maps, yet-another-react-lightbox, a local star rating component, react-hook-form 7.
  - React Router 7, and Redux Toolkit 2 + react-redux 9 with the same persisted state.
- **Phase 2**:
  - 7 unused dependencies removed, plus uuid and js-sha512.
  - Swiper 12 replaces react-id-swiper.
  - moment and universal-cookie upgraded.
  - Security review with fixes (`docs/migration/security-review.md`).
- **Phase 3**:
  - Multi-stage non-root Dockerfile with nginx on 8080, /healthz, and runtime env injection with escaping.
  - Bicep for Log Analytics, ACR, managed identity with AcrPull, a Container Apps environment and a Container App (`infra/`).
  - Validation record (`docs/migration/validation.md`).
  - CircleCI unchanged (it still builds the root Dockerfile).

Order deviations: Phase 1 ran 1.1 → 1.5 → 1.6 → 1.2 → 2.2 → 1.3 → 1.4 → 1.7, and 3.1/3.2 were committed before 2.4. The reasons are in `docs/migration/decisions.md`, which also records every other ambiguity resolved.

## Validation (commands and results)

All of these ran on Node 20.20.2. Full record: `docs/migration/validation.md`.

- **`npm ci`:** exit 0, no flags. The only notice is a deprecation for react-load-script.
- **`npm run build`:** exit 0. Warnings, all Dart Sass deprecations from Bootstrap 5.3 and the app SCSS: `[import]`, `[global-builtin]`, `[if-function]`, `[color-functions]` (20 shown plus "343 repetitive deprecation warnings omitted"). No Vite/Rollup/esbuild warnings.
- **`CI=true npm test`:** 18 files, 78 tests passed.
- **`npm audit --omit=dev` / `npm audit`:** 0 / 0.
- **Dev server:** `./frontend start`, then curl :3000 returns 200, then `./frontend stop`.
- **`scripts/smoke-test.sh --dev` and `--prod`:** 6/6 each with zero console errors. The routes are /, /category/widgets, /product/blue-widget, /cart, /login and /checkout. Each also asserts that API calls go to `window._env_.APP_BASE_URL + APP_API_VERSION`, and on the product page that the gallery renders.
- **Container-equivalent run:**
  - Build output, `env.sh` and `conf/` were served by nginx as a non-root user on :8080.
  - /healthz returns 200, and SPA routes return 200.
  - CSP, HSTS, X-Frame-Options and no-store are set on index.html and env-config.js.
  - The `APP_BASE_URL` override from env reaches env-config.js.
  - With `SMOKE_API_ORIGIN=http://localhost:9999 SMOKE_EXPECT_HEADERS=1 scripts/smoke-test.sh --url http://localhost:8080`: 6/6 + 3/3.
- **`hadolint Dockerfile`:** clean.
- **`bicep build infra/main.bicep`, `bicep lint`, `bicep build-params infra/main.bicepparam`:** clean. The parameter names in main.parameters.json all exist in main.bicep.

## Not validated, and why

- **Docker image build/run and HEALTHCHECK:** no Docker daemon, and the devcontainer lacks CAP_SYS_ADMIN. Run:
  ```
  docker build -t shopizer-shop:local .
  docker run --rm -d --name shop -p 8080:8080 -e APP_BASE_URL=http://localhost:9999 shopizer-shop:local
  curl -f http://localhost:8080/healthz
  docker inspect --format '{{.Config.User}}' shopizer-shop:local        # expect 101:101
  docker inspect --format '{{.State.Health.Status}}' shop                # after ~30 s: healthy
  SMOKE_API_ORIGIN=http://localhost:9999 SMOKE_EXPECT_HEADERS=1 scripts/smoke-test.sh --url http://localhost:8080
  docker rm -f shop
  ```
- **`az bicep build` / what-if / deployment:** az CLI not installed, and the task forbids calling Azure. Run:
  ```
  az bicep build --file infra/main.bicep
  az deployment group what-if -g <rg> -f infra/main.bicep -p infra/main.parameters.json -p appBaseUrl=<backend-url>
  ```
- **Real backend:** nothing answers at http://localhost:8080. Start the Shopizer backend there and run `scripts/smoke-test.sh --dev`. The script runs the unmocked test automatically when `/actuator/health/ping` answers `{"status":"UP"}`.

## Dependencies and audit, before and after

| | Before (main) | After |
|---|---|---|
| Node | 16 (fails on 20 without OpenSSL workaround and lockfile fix) | 20 |
| Declared deps (prod + dev) | 49 (47 + 2) | 40 (31 + 9) |
| Installed packages | 2,087 | 272 |
| `npm audit --omit=dev` | 244 (35 critical, 67 high, 132 moderate, 10 low) | **0** |
| `npm ci` on Node 20 | fails (lockfile out of sync, peer conflicts) | succeeds without flags |

- **Removed (22):** google-maps-react, js-sha512, node-fetch, react-app-polyfill, react-breadcrumbs-dynamic, react-countdown-now, react-countup, react-custom-scrollbars-2, react-fullpage, react-id-swiper, react-lightgallery, react-meta-tags, react-modal-video, react-scripts, react-star-ratings, react-sticky-el, react-toast-notifications, react-visibility-sensor, redux, redux-thunk, uuid, redux-devtools-extension.
- **Added (13):** `@reduxjs/toolkit@^2.16.0`, `@vis.gl/react-google-maps@^1.10.2`, `dompurify@^3.5.2`, `react-toastify@^11.2.0`, `yet-another-react-lightbox@^3.33.2`, `@playwright/test@^1.66.1`, `@testing-library/dom@^10.4.2`, `@testing-library/jest-dom@^6.9.1`, `@testing-library/react@^16.3.3`, `@vitejs/plugin-react@^5.2.0`, `jsdom@^29.1.1`, `vite@^7.3.8`, `vitest@^4.1.12`.
- **Upgraded (20):** @stripe/react-stripe-js: ^1.1.2 → ^8.0.1; @stripe/stripe-js: ^1.11.0 → ^10.5.1; axios: ^0.21.1 → ^1.22.0; bootstrap: 4.5.0 → ^5.3.9; moment: ^2.29.1 → ^2.31.0; react: ^16.6.0 → ^19.3.1; react-bootstrap: 1.0.1 → ^2.10.10; react-cookie-consent: ^6.2.1 → ^10.0.2; react-dom: ^16.6.0 → ^19.3.1; react-hook-form: ^6.13.1 → ^7.94.0; react-idle-timer: ^4.5.2 → ^5.7.3; react-paginate: ^7.0.0 → ^8.3.0; react-redux: ^7.1.3 → ^9.3.2; react-router-dom: ^5.1.2 → ^7.18.8; react-scroll: ^1.7.14 → ^1.9.3; react-spinners: ^0.9.0 → ^0.18.0; react-to-print: ^2.12.3 → ^3.3.0; swiper: ^5.4.1 → ^12.2.0; universal-cookie: ^4.0.4 → ^8.1.2; sass: ^1.29.0 → ^1.109.0.
- **Moderate/low findings:** none remain, so no justification is needed. No `overrides` are used.

## Ledger totals (docs/migration/cost-ledger.md)

24 rows. The harness reports a subagent's usage as one combined token count, with no input/output split. Orchestrator rows are estimates.

| Phase | Calls | Total tokens |
|---|---:|---:|
| Exploration | 1 | 0 |
| Planning | 0 | 0 |
| Editing | 14 | 1,362,964 |
| Validation | 3 | 269,083 |
| Retries | 2 | 0 |
| Unassigned | 4 | 7,015,000 |
| **Overall** | **24** | **8,647,047** |

| Model | Calls | Total tokens |
|---|---:|---:|
| claude-opus-5-5 | 9 | 7,142,725 |
| claude-sonnet-5-5 | 8 | 864,987 |
| claude-haiku-5-5 | 7 | 639,335 |

- **Subagents only (reported):** 1,632,047 tokens over 15 subagent runs (Sonnet 8, Haiku 6, Opus 1).
- **Orchestrator (estimated):** about 6.9M tokens across 4 phase rows. Most of it is prompt-cache re-reads of the growing context, so it overstates fresh-token cost.
- **Retries:** none at model tier. The 2 "Retries" rows are one-line orchestrator review fixes (moment namespace import, relative product link). Their cost is inside the orchestrator estimate.

## Open risks

- **Security (backend/design, see security-review.md section 7):**
  - The auth token is still in localStorage, so any XSS could read it.
  - Four Google API keys are in **git history** and should be revoked or restricted.
  - The Nuvei payment flow needs a server-side design.
  - The CSP is only a baseline (object-src/base-uri/frame-ancestors), not a full script-src policy.
- **App behaviour outside the smoke routes:**
  - The smoke test covers 6 routes with fixtures.
  - /contact, /search/:id and /content/:id crash on a cold load when data is missing, from data-shape assumptions in code that existed before.
  - A cold deep link to /category or /product needs the persisted ids, which is why the smoke test seeds localStorage.
  - My Account (accordion), the quick-view modal and the forms are unit-tested or were checked once by an agent with Playwright, but are not in the smoke suite.
- **Visual parity:**
  - Bootstrap 5 changed defaults for forms, buttons and the modal close icon.
  - The breadcrumbs, star ratings, lightbox and toasts are re-implementations or new libraries.
  - No visual regression testing was done, so manual UI review is recommended.
- **Container:** the image was never actually built. Ports moved from 80 to **8080**, so anything that ran the old image with `-p 80:80` must change.
- **Deprecated libraries:** react-load-script is unmaintained. moment is in maintenance mode, and dayjs or native Intl would replace it. The Sass `@import` deprecation will matter for Dart Sass 3.
- **Pre-existing bugs found but not fixed** (listed in the 0.3 notes):
  - `DECREASE_QUANTITY` is a no-op.
  - The cart count is derived inconsistently.
  - The health ping redirects to /not-found on failure.
  - `lang=undefined` appears in the country request.

## Recommended next steps

1. Run the Docker and `az` commands above, then a what-if against a dev resource group.
2. Revoke or restrict the Google API keys from git history. Plan server-side token handling with httpOnly cookies, and the Nuvei server flow.
3. Extend the smoke suite to /contact, /search, /content, /my-account and the checkout form, with fixtures. Fix the cold-load crashes.
4. Do a visual review of the Bootstrap 5 changes, or add Playwright screenshot comparisons.
5. Tighten the CSP using Report-Only in staging. The smoke test fails on console errors, so it cannot run in report-only mode.
6. Optionally drop the `--legacy-peer-deps` fallbacks still present in `.devcontainer` postCreateCommand and `./frontend`, which are no longer needed. Replace moment and react-load-script.

## Cost (measured)

Measured from the session transcripts: 516 model calls, **53,376,496 tokens**, **$17.20** at Claude API list prices. That total includes the post-migration cost questions ($0.54); the migration alone was $16.67.

By model: Opus $10.05, Sonnet $6.65, Haiku $0.50.

By category: Exploration $1.03, Planning $1.66, Editing $8.01, Validation $3.38, Retries $0.69, Reporting $1.72, Context compaction $0.17, Cost reporting (after migration) $0.54.

The per-row figures in earlier ledger versions were estimates and are superseded. Details, prices and method: [cost-ledger.md](cost-ledger.md#measured-token-usage-and-cost); every call: [cost-calls.csv](cost-calls.csv).
