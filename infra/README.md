# Infrastructure (Azure Container Apps, Bicep)

> **These commands were NOT run against Azure.** Only local Bicep compilation/lint was performed
> (`bicep build`, `bicep lint`, `bicep build-params`). Nothing was deployed, no what-if was run.

Deploys the static React SPA (nginx, non-root, port 8080) to Azure Container Apps:
Log Analytics, Container Registry (Basic, admin disabled), a user-assigned managed identity with **AcrPull** on the registry,
a Container Apps environment, and the Container App (external HTTPS ingress, scale 0..3 on 50 concurrent requests).

Files: `main.bicep`, `main.parameters.json` (ARM parameters, used in the commands below), `main.bicepparam` (equivalent Bicep-native example).
Use one parameter format or the other; do not mix `.bicepparam` with `-p key=value` overrides.

## Prerequisites
- Azure CLI >= 2.60 (`az bicep install`) and an Azure subscription where you may create resources and role assignments (Owner, or Contributor + User Access Administrator).
- `az login` and `az account set --subscription <id>`.
- Resource providers registered: `Microsoft.App`, `Microsoft.OperationalInsights`, `Microsoft.ContainerRegistry`, `Microsoft.ManagedIdentity`.
- The external Shopizer backend URL (`appBaseUrl`, no default) must be reachable from browsers and allow CORS from the app URL.
- The repo-root `Dockerfile` (nginx on 8080, serves `/healthz` with 200, env.sh generates `env-config.js` at start).

## Two-step flow (why)
The ACR is created by this template, so it is empty on first deployment. Step 1 deploys with the public placeholder image
`mcr.microsoft.com/k8se/quickstart:latest`, which listens on **port 80** and has no `/healthz`. With `useAcr=false` (default) the template
therefore targets port 80, adds no ACR registry config and no probes. Step 2 pushes the real image and redeploys with
`useAcr=true`: ingress targets `targetPort` (8080), the registry is wired with the managed identity, and liveness/readiness probes hit `GET /healthz` on 8080.

## Commands
```bash
RG=rg-shopizer-shop
LOC=westeurope

# 0. Validate locally (no Azure access needed)
az bicep build --file infra/main.bicep --stdout > /dev/null      # or: bicep build infra/main.bicep --stdout > /dev/null
az bicep lint  --file infra/main.bicep

# 1. Resource group
az group create -n $RG -l $LOC

# (optional) what-if preview -- documented only
az deployment group what-if -g $RG -f infra/main.bicep -p infra/main.parameters.json -p appBaseUrl=https://api.example.com

# 2. Deploy infrastructure with the placeholder image
az deployment group create -g $RG -f infra/main.bicep -p infra/main.parameters.json \
  -p appBaseUrl=https://api.example.com --query properties.outputs

ACR=$(az deployment group show -g $RG -n main --query properties.outputs.acrName.value -o tsv)

# 3. Build and push the image (from the repo root; the Dockerfile is at the root)
az acr build -r $ACR -t shopizer-shop:1.0.0 .
#   or locally:
#   az acr login -n $ACR
#   docker build -t $ACR.azurecr.io/shopizer-shop:1.0.0 . && docker push $ACR.azurecr.io/shopizer-shop:1.0.0

# 4. Switch the app to the real image (second deployment)
az deployment group create -g $RG -f infra/main.bicep -p infra/main.parameters.json \
  -p appBaseUrl=https://api.example.com -p useAcr=true -p image=$ACR.azurecr.io/shopizer-shop:1.0.0
#   Later releases only: az containerapp update -g $RG -n shopizer-app --image $ACR.azurecr.io/shopizer-shop:1.0.1

# 5. Open the app
az deployment group show -g $RG -n main --query properties.outputs.appUrl.value -o tsv

# 6. Tear down everything
az group delete -n $RG --yes --no-wait
```
Pass secure values on the command line or from Key Vault, never in committed files, e.g. `-p appMapApiKey=$MAP_KEY`.
If you pass a different `namePrefix`, the container app is named `<prefix>-app`.

## Networking
Ingress is public HTTPS on **443** (TLS terminated by the Container Apps environment, managed certificate on `*.azurecontainerapps.io`),
forwarding to `targetPort` (8080) in the container. With `allowInsecure: false` requests to port 80 are redirected to HTTPS. Port 8080 is never exposed publicly.

## Configuration and secrets
Parameters map 1:1 to the container env vars (`APP_BASE_URL`, `APP_API_VERSION`, `APP_MERCHANT`, `APP_PRODUCT_GRID_LIMIT`, `APP_MAP_API_KEY`,
`APP_NUVEI_TERMINAL_ID`, `APP_NUVEI_SECRET`, `APP_PAYMENT_TYPE`, `APP_STRIPE_KEY`, `APP_THEME_COLOR`, `APP_PRODUCTION`).
`env.sh` writes them into `env-config.js` (`window._env_`) at container start.

**Warning: every value is served to browsers in `env-config.js`. A payment SECRET (`APP_NUVEI_SECRET`, Stripe `sk_...`) must NOT be given
to a browser app at all; leave `appNuveiSecret` empty and keep such secrets on the backend.** `appMapApiKey` and `appNuveiSecret` are `@secure()`
and are stored as Container App secrets (`secretRef`) only so they stay out of deployment history and the portal's env listing; this does not hide them from end users.
Empty secure values create no secret (Container Apps rejects empty secrets) and the env var is set to an empty string.
Restrict the map key by HTTP referrer; use only the Stripe publishable key.

## Identity
A user-assigned identity (`<prefix>-id`) holds **AcrPull** on the registry (role assignment name `guid(acr.id, identity.id, roleId)`).
The container app depends on that assignment so the first pull does not race. The ACR admin user is disabled; no registry passwords exist.
