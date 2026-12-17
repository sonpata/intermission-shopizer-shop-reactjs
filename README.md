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

The image builds with Node 20 and serves the app with unprivileged nginx on port **8080**.

```sh
docker build -t shopizerecomm/shopizer-shop-reactjs .

docker run --rm -p 80:8080 \
  -e APP_MERCHANT=DEFAULT \
  -e APP_BASE_URL=http://localhost:8080 \
  shopizerecomm/shopizer-shop-reactjs
```

The shop is then at http://localhost. Every variable in `.env` can be overridden with `-e`; the values are written to `env-config.js` when the container starts, so they are visible to visitors.

## Deploy to Azure Container Apps

`infra/main.bicep` creates a container registry, a managed identity with pull access, Log Analytics, a Container Apps environment and the app. You need the Azure CLI and permission to create role assignments (Owner, or Contributor plus User Access Administrator).

```sh
RG=shopizer-shop-rg
export APP_BASE_URL=https://your-backend.example.com

az group create -n $RG -l westeurope

# 1. platform only (no image yet)
az deployment group create -g $RG -n platform -p infra/main.bicepparam

# 2. build the image in the registry
ACR=$(az deployment group show -g $RG -n platform --query properties.outputs.registryName.value -o tsv)
export IMAGE_TAG=$(git rev-parse --short HEAD)
az acr build -r $ACR -t shopizer-shop:$IMAGE_TAG .

# 3. deploy the app and print its URL
az deployment group create -g $RG -n app -p infra/main.bicepparam --query properties.outputs.appUrl.value -o tsv
```

The backend must allow CORS requests from the app's URL.

## Change theme color

env should have
APP_THEME_COLOR=#D1D1D1
