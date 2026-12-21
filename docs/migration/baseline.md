# Baseline (before modernization)

Recorded on 2026-12-21 at commit 856b2a3 (main + devcontainer), before any upgrade.

## Toolchain

- Node 16.20.2 / npm 9.8.1 (devcontainer image `javascript-node:1-16-bullseye`)
- react-scripts 4.0.3 (CRA, webpack 4), React 16, react-router-dom 5, redux 4 + react-redux 7, react-bootstrap 1.0.1 + bootstrap 4.5.0, axios 0.21, react-id-swiper 4 + swiper 5
- 47 dependencies, 2 devDependencies; 2,087 packages installed
- Tests: none (`src/` has no test files; `npm test` has nothing to run)

## Build

`npm run build` on Node 16: **Compiled successfully** (exit 0), no ESLint warnings.
Sass printed 5 Dart Sass "slash-div" deprecation warnings from `node_modules/bootstrap/scss/_variables.scss` and reported "63 repetitive deprecation warnings omitted".

Output sizes after gzip (main chunks):

```
137.97 KB  baseline-build/static/js/7.98485ad3.chunk.js
  75.89 KB   baseline-build/static/css/main.f5fefcc9.chunk.css
  40.04 KB   baseline-build/static/js/10.5d93351b.chunk.js
  39.17 KB   baseline-build/static/js/3.8c5ca0dd.chunk.js
  24.76 KB   baseline-build/static/js/0.1df3cf0d.chunk.js
  20.46 KB   baseline-build/static/css/7.1c265f44.chunk.css
  12.48 KB   baseline-build/static/js/8.1f2d5137.chunk.js
  10.89 KB   baseline-build/static/js/12.45c62920.chunk.js
... (31 files in total)
```

## Node 20 behaviour of the old toolchain

- `npm ci` on Node 20 / npm 10 **fails**: `package.json` and `package-lock.json` are out of sync ("lock file's type-fest@0.21.3 does not satisfy type-fest@0.13.1"). The README already says to fall back to `npm install --legacy-peer-deps`.
- `npm run build` on Node 20 **fails** with `ERR_OSSL_EVP_UNSUPPORTED` (webpack 4 MD4 hashing). It works with `NODE_OPTIONS=--openssl-legacy-provider`.

## npm audit (`npm audit --omit=dev`)

**244 vulnerabilities: 35 critical, 67 high, 132 moderate, 10 low.** Because react-scripts is in `dependencies`, `--omit=dev` leaves out almost nothing (2,056 of 2,087 packages count as prod).

Direct dependencies flagged:

- axios: high
- moment: high
- node-fetch: high
- react-cookie-consent: high
- react-fullpage: critical
- react-scripts: high
- swiper: critical
- universal-cookie: low
- uuid: moderate

## Routes (src/App.js, react-router-dom 5 `<Switch>`)

| Path | Component |
|---|---|
| `/` | Home |
| `/category/:id` | Category |
| `/product/:id` | ProductDetail |
| `/content/:id` | Content |
| `/search/:id` | SearchProduct |
| `/contact` | Contact |
| `/my-account` | MyAccount |
| `/register` | LoginRegister |
| `/login` | LoginRegister |
| `/forgot-password` | ForgotPassword |
| `/customer/:code/reset/:id` | ResetPassword |
| `/cart` | Cart |
| `/recent-order` | RecentOrder |
| `/order-details/:id` | OrderDetails |
| `/checkout` | Checkout |
| `/order-confirm` | OrderConfirm |
| `/not-found` | NotFound |
| *(no path, catch-all)* | NotFound |

All page components are loaded with `React.lazy` inside one `<Suspense>`. Providers, from outside in: `react-redux Provider` → `ToastProvider` (react-toast-notifications) → `BreadcrumbsProvider` (react-breadcrumbs-dynamic) → `BrowserRouter`.

## Runtime configuration

`public/index.html` loads `%PUBLIC_URL%/env-config.js`, which sets `window._env_`. `env.sh` generates that file from `.env` and overrides each key with an environment variable of the same name if one is set. The Docker image runs `env.sh` before nginx starts.

## Other observations

- `react-hooks-paginator` and `react-custom-scrollbars` appear only in **commented-out** imports (`src/pages/category/Category.js:5`, `src/wrappers/product/ProductDescriptionTab.js:15`), so the build does not break.
- `dangerouslySetInnerHTML` is used in 10 files under `src/`. `react-id-swiper` is imported in 3 files.
- The store is built with `createStore` + `redux-thunk` + `redux-localstorage-simple` (`save()`/`load()` with default options, i.e. the whole state under the `redux_localstorage_simple` key) + `composeWithDevTools`.
