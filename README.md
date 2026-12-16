This project is built with [Vite](https://vite.dev).

## Available Scripts

In the project directory, you can run the commands below

Configure shopizer backend in public/env-config.js

## Tested with node v24 (requires node >= 22.22)

Built with React 19, React Router 8, Redux Toolkit, Bootstrap 5 and Vite 8.

### USING NPM

### `npm i`

### `npm run dev`

http://localhost:3000

## Devcontainer

The repository ships a devcontainer (`.devcontainer/devcontainer.json`) with Node 24 and [Claude Code](https://claude.com/claude-code) preinstalled. Dependencies are installed automatically when the container is created.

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

## Docker

The image is a two-stage build: the bundle is built on `node:20-alpine` and served by unprivileged nginx (non-root, port 8080).

```
docker build -t shopizer-shop-reactjs .

docker run --rm -p 8080:8080 \
  -e APP_MERCHANT=DEFAULT \
  -e APP_BASE_URL=http://localhost:8080 \
  shopizer-shop-reactjs
```

http://localhost:8080

Configuration is applied at container start, not at build time: `docker/40-env-config.sh` writes `/env-config.js` (`window._env_`) from the keys in `.env`, each overridable by an environment variable of the same name. The same image therefore runs in every environment. All of these values are delivered to the browser, so do not put secrets in them.

`GET /healthz` returns `200 ok` for health probes.

## Azure Container Apps

`infra/` contains the Bicep templates: Log Analytics workspace, Azure Container Registry, a managed identity with `AcrPull`, a Container Apps environment and the container app (external HTTPS ingress on port 8080, health probes, HTTP autoscaling).

```
az login
RESOURCE_GROUP=rg-shopizer-shop-dev LOCATION=westeurope \
APP_BASE_URL=https://<shopizer-backend> ./infra/deploy.sh
```

The script provisions the infrastructure, builds the image in the registry (`az acr build`, no local Docker needed), rolls out the new tag and prints the URL. Settings live in `infra/main.bicepparam`; copy it per environment and pass it with `PARAMS=infra/prod.bicepparam`.

The Shopizer backend has to allow the app's origin via CORS.

## Change theme color

env should have
APP_THEME_COLOR=#D1D1D1
