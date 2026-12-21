Storefront built with React and [Vite](https://vite.dev). Tests run on [Vitest](https://vitest.dev).

## Available Scripts

In the project directory, you can run the commands below

Configure shopizer backend in public/env-config.js

## Requires Node 20.19+ (or 22.12+)

### USING NPM

### `npm i`

If it fails run the following

### `npm install --legacy-peer-deps`

### `npm run dev` (or `npm start`)

http://localhost:3000

### `npm run build` / `npm run preview` / `npm test`

Production build to `build/` (override with `BUILD_PATH`), serve it locally, and run the unit tests.

## Devcontainer

The repository ships a devcontainer (`.devcontainer/devcontainer.json`) with Node 20 and [Claude Code](https://claude.com/claude-code) preinstalled. Dependencies are installed automatically when the container is created.

Open the folder in VS Code (or IntelliJ) and choose **Reopen in Container**. Port 3000 is forwarded to the host.

Inside the container, manage the dev server with the `frontend` script (available on the `PATH`, or as `./frontend` from the repository root):

| Command            | Description                                         |
|--------------------|-----------------------------------------------------|
| `frontend start`   | start the dev server in the background              |
| `frontend stop`    | stop the dev server                                 |
| `frontend restart` | restart the dev server                              |
| `frontend status`  | show whether the dev server is running              |
| `frontend logs`    | follow the dev server output                        |

The shop is then available on the host at http://localhost:3000. The backend is expected at `http://localhost:8080` on the host (see `APP_BASE_URL`).

Run `claude` in the container terminal to start Claude Code (log in on first use; the login survives container rebuilds).

### docker files ###

The image is a multi-stage build (node:20-alpine build, nginx:stable-alpine runtime). nginx runs as the
non-root user (uid 101) and listens on port 8080; `GET /healthz` returns 200 (used by the Docker
HEALTHCHECK and the Azure Container Apps probes).

`.env` is NOT baked into the image. On every container start `env.sh` regenerates
`/usr/share/nginx/html/env-config.js` (`window._env_`) from `env.defaults` (list of variables and
non-secret defaults) overridden by the container's environment variables of the same name.
Pass every setting you need with `-e` (APP_BASE_URL, APP_API_VERSION, APP_MERCHANT, APP_PRODUCT_GRID_LIMIT,
APP_MAP_API_KEY, APP_NUVEI_TERMINAL_ID, APP_NUVEI_SECRET, APP_PAYMENT_TYPE, APP_STRIPE_KEY, APP_THEME_COLOR).
APP_BASE_URL is the URL of the Shopizer backend as seen from the user's *browser*.

```
docker build -t shopizer-shop:local .

docker run --rm -p 8080:8080 \
  -e APP_MERCHANT=DEFAULT \
  -e APP_BASE_URL=http://localhost:8080 \
  shopizer-shop:local

curl -f http://localhost:8080/healthz
```

Open http://localhost:8080 (point APP_BASE_URL at your running Shopizer backend; the backend is not part
of this image and also defaults to port 8080, so map one of them to another host port if both run locally).

`env.sh [DEFAULTS_FILE] [OUTPUT_FILE]` also works locally: with no arguments it reads `.env` and writes
`./env-config.js` (this is what `npm run intergartion` uses).

## Change theme color

env should have
APP_THEME_COLOR=#D1D1D1
