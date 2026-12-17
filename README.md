This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Available Scripts

In the project directory, you can run the commands below

Configure shopizer backend in public/env-config.js

## Tested with node  v16.13.0

### USING NPM

### `npm i`

If it fails run the following

### `npm install --legacy-peer-deps`

### `npm run dev`

http://localhost:3000

## Devcontainer

The repository ships a devcontainer (`.devcontainer/devcontainer.json`) with Node 16 and [Claude Code](https://claude.com/claude-code) preinstalled. Dependencies are installed automatically when the container is created.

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

The `Dockerfile` builds the app on Node 20 (alpine) and serves the static
bundle with an unprivileged nginx (alpine) on port **8080**.

```bash
docker build -t shopizer-shop-reactjs .

docker run --rm -p 8080:8080 \
  -e APP_BASE_URL=http://localhost:8080 \
  -e APP_MERCHANT=DEFAULT \
  shopizer-shop-reactjs
```

The shop is then at http://localhost:8080 (`/healthz` answers `ok`). If the
backend also runs locally on port 8080, publish the shop on another host port,
e.g. `-p 3001:8080`.

At start-up the container writes `env-config.js` (`window._env_`) from its
environment: every key in `.env` can be set with `-e KEY=value`; keys that are
not set, or are set empty, keep their `.env` default. These values are sent to the
browser, so never put real secrets in them.

## Azure Container Apps

`infra/` deploys the image to [Azure Container Apps](https://learn.microsoft.com/azure/container-apps/)
with Bicep:

| File                      | Purpose                                                                 |
|---------------------------|-------------------------------------------------------------------------|
| `infra/main.bicep`        | Log Analytics, Container Apps environment, Container Registry, managed identity (AcrPull), Container App with HTTPS ingress, health probes and HTTP scaling |
| `infra/main.bicepparam`   | parameters, read from environment variables                             |
| `infra/deploy.sh`         | creates the resource group, builds the image in the registry (`az acr build`, no local Docker needed) and deploys |
| `.github/workflows/azure-container-apps.yml` | runs `infra/deploy.sh` from GitHub Actions (manual trigger, OIDC login) |

Prerequisites: Azure CLI 2.53 or later with Bicep (`az bicep install`), `jq`, and `az login`
with Contributor and User Access Administrator (or Owner) on the resource group
(the template creates a role assignment).

```bash
APP_BASE_URL=https://shopizer-api.example.com \
APP_STRIPE_KEY=pk_live_... \
infra/deploy.sh
```

The script prints the shop URL at the end. Optional settings: `RESOURCE_GROUP`
(default `rg-shopizer-dev`), `LOCATION` (default `westeurope`), `ENVIRONMENT_NAME`
(default `dev`), `IMAGE_TAG` (default: the git commit), `MIN_REPLICAS` /
`MAX_REPLICAS`, and the `APP_*` settings (see `infra/main.bicepparam`). The key
settings (`APP_STRIPE_KEY`, `APP_MAP_API_KEY`, `APP_NUVEI_*`) are stored as
Container App secrets.

The browser calls the backend directly, so the backend must be reachable over
HTTPS and its CORS settings must allow the Container App's URL.

## Change theme color

env should have
APP_THEME_COLOR=#D1D1D1
