# Migration decisions

Ambiguities resolved during the migration. Each one takes the conservative option.

1. **[0.1]** Node 20 is installed with the nvm that ships in the devcontainer image (/usr/local/share/nvm), and nvm default is set to 20. Node 16 is kept for the baseline only.
2. **[0.1]** react-scripts 4 (webpack 4) fails on Node 20 with ERR_OSSL_EVP_UNSUPPORTED. Until Vite replaces it (1.1), the devcontainer sets NODE_OPTIONS=--openssl-legacy-provider. That is the smallest change that keeps `npm start` working on the new image.
3. **[0.1]** The existing untracked build/ directory is left alone. A copy was saved outside the repo before any build, and the baseline build was written to a scratch directory (BUILD_PATH) so build/ was not overwritten. After 1.1 the Vite build writes to build/ as the task requires, and build/ stays ignored.
4. **[0.1]** Task 0.1 was edited by the orchestrator directly instead of a Haiku subagent, because the change is six lines.
5. **[0.3]** There is no currency reducer: `currencyData` is commented out in `src/redux/reducers/rootReducer.js`. The suite tests the store/merchant reducer in its place, plus product, loader and content. No currency code was added.
6. **[0.3]** The smoke test seeds localStorage (`redux_localstorage_simple` with category/product ids and translations, and `thekey` = APP_BASE_URL) before each route. The app routes by friendlyUrl slug but reads numeric ids from persisted redux state, so a cold deep link to /category or /product cannot work without them. This matches how a returning user arrives. It is listed as an app limitation in the report, and the test is not changed to hide it.
7. **[0.3]** Playwright does not support Debian 11 arm64, the old devcontainer base. Chromium was installed with PLAYWRIGHT_HOST_PLATFORM_OVERRIDE=ubuntu22.04-arm64, and the OS libraries came from archive.debian.org. The new Node 20 bookworm image from 0.1 is supported natively, so `npx playwright install --with-deps chromium` should work there.
8. **[0.3]** Installing the test dependencies needed `--legacy-peer-deps` on the old toolchain. That is allowed for Phase 0 and is removed in Phase 1 (acceptance criterion 1).
