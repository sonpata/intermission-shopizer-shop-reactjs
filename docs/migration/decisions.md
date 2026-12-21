# Migration decisions

Ambiguities resolved during the migration. Each one takes the conservative option.

1. **[0.1]** Node 20 is installed with the nvm that ships in the devcontainer image (/usr/local/share/nvm), and nvm default is set to 20. Node 16 is kept for the baseline only.
2. **[0.1]** react-scripts 4 (webpack 4) fails on Node 20 with ERR_OSSL_EVP_UNSUPPORTED. Until Vite replaces it (1.1), the devcontainer sets NODE_OPTIONS=--openssl-legacy-provider. That is the smallest change that keeps `npm start` working on the new image.
3. **[0.1]** The existing untracked build/ directory is left alone. A copy was saved outside the repo before any build, and the baseline build was written to a scratch directory (BUILD_PATH) so build/ was not overwritten. After 1.1 the Vite build writes to build/ as the task requires, and build/ stays ignored.
4. **[0.1]** Task 0.1 was edited by the orchestrator directly instead of a Haiku subagent, because the change is six lines.
