# Azure deployment (Azure Container Apps)

`main.bicep` provisions everything the shop needs:

- Log Analytics workspace (container logs)
- Azure Container Registry (Basic, admin user disabled)
- User-assigned managed identity with `AcrPull` on the registry
- Container Apps environment and a `frontend` container app (external HTTPS ingress, port 80)

The app's runtime settings are container environment variables. `env.sh` turns them into `window._env_` at start-up, so the same image runs in every environment.

## Prerequisites

- Azure CLI (`az`) with Bicep (`az bicep install`)
- Rights to create resources in a subscription
- Resource providers registered (one time):
  ```sh
  az provider register -n Microsoft.App
  az provider register -n Microsoft.ContainerRegistry
  az provider register -n Microsoft.OperationalInsights
  ```

## Deploy

Run from the repository root. Pass a placeholder such as `unused` for any secret you don't use. Prefer a parameter file or environment variables over typing secrets into shell history.

```sh
RG=rg-shop
az group create -n $RG -l westeurope

# 1. Infrastructure, using the placeholder image
az deployment group create -g $RG -f infra/main.bicep \
  -p namePrefix=shop \
  -p backendBaseUrl=https://api.example.com \
  -p stripeKey=<stripe-key> -p nuveiSecret=unused -p mapApiKey=<maps-key>

REGISTRY=$(az deployment group show -g $RG -n main --query properties.outputs.registryName.value -o tsv)
LOGIN=$(az deployment group show -g $RG -n main --query properties.outputs.registryLoginServer.value -o tsv)

# 2. Build the image in Azure Container Registry (no local Docker needed)
TAG=$(git rev-parse --short HEAD)
az acr build -r $REGISTRY -t shop-frontend:$TAG .

# 3. Roll the container app to the new image
az deployment group create -g $RG -f infra/main.bicep \
  -p namePrefix=shop -p backendBaseUrl=https://api.example.com \
  -p stripeKey=<stripe-key> -p nuveiSecret=unused -p mapApiKey=<maps-key> \
  -p containerImage=$LOGIN/shop-frontend:$TAG

az deployment group show -g $RG -n main --query properties.outputs.appUrl.value -o tsv
```

The first deployment runs the placeholder image, because the app image does not exist until step 2.

## Notes

- `backendBaseUrl` is used by the browser, so it must be the public URL of the Shopizer API. Allow the app URL in the backend's CORS settings.
- `minReplicas` defaults to 1. Set it to 0 to scale to zero and save cost, at the price of cold starts.
- Secrets are stored as Container App secrets and referenced from the environment, not as plain values.
- Local run of the same image: `docker build -t shop-frontend . && docker run --rm -p 80:80 -e APP_BASE_URL=http://host.docker.internal:8080 shop-frontend`.
