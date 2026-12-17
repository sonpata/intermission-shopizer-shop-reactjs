#!/usr/bin/env bash
# Builds the image in Azure Container Registry and deploys the shop to
# Azure Container Apps. Needs the Azure CLI (az login done); no local Docker.
#
#   APP_BASE_URL=https://api.example.com infra/deploy.sh
#
# Settings (environment variables):
#   APP_BASE_URL       required: Shopizer backend URL the browser calls
#   RESOURCE_GROUP     default: rg-$NAME_PREFIX-$ENVIRONMENT_NAME
#   LOCATION           default: westeurope (used when creating the group)
#   NAME_PREFIX        default: shopizer
#   ENVIRONMENT_NAME   default: dev
#   IMAGE_TAG          default: current git commit (short SHA)
#   APP_MERCHANT, APP_PAYMENT_TYPE, APP_THEME_COLOR, APP_STRIPE_KEY,
#   APP_MAP_API_KEY, APP_NUVEI_TERMINAL_ID, APP_NUVEI_SECRET,
#   MIN_REPLICAS, MAX_REPLICAS: see infra/main.bicepparam
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

: "${APP_BASE_URL:?set APP_BASE_URL to the Shopizer backend URL, e.g. https://api.example.com}"
export NAME_PREFIX="${NAME_PREFIX:-shopizer}"
export ENVIRONMENT_NAME="${ENVIRONMENT_NAME:-dev}"
RESOURCE_GROUP="${RESOURCE_GROUP:-rg-$NAME_PREFIX-$ENVIRONMENT_NAME}"
LOCATION="${LOCATION:-westeurope}"
IMAGE_NAME="shopizer-shop-reactjs"
if [[ -z "${IMAGE_TAG:-}" ]]; then
  IMAGE_TAG="$(git rev-parse --short HEAD)"
  # uncommitted changes go into the build context: do not reuse the commit tag
  [[ -z "$(git status --porcelain -- . ':!infra')" ]] || IMAGE_TAG="$IMAGE_TAG-dirty-$(date +%s)"
fi
export IMAGE_TAG

deploy() {
  az deployment group create \
    --resource-group "$RESOURCE_GROUP" \
    --name "shopizer-shop-$(date +%Y%m%d%H%M%S)" \
    --template-file infra/main.bicep \
    --parameters infra/main.bicepparam \
    --query properties.outputs --output json
}

echo "==> Registering resource providers"
for ns in Microsoft.App Microsoft.ContainerRegistry Microsoft.OperationalInsights Microsoft.ManagedIdentity; do
  az provider register --namespace "$ns" --wait --output none
done

echo "==> Resource group $RESOURCE_GROUP ($LOCATION)"
az group create --name "$RESOURCE_GROUP" --location "$LOCATION" --output none

echo "==> Shared resources (registry, environment, identity)"
outputs="$(DEPLOY_APP=false deploy)"
registry="$(jq -r .registryName.value <<<"$outputs")"

echo "==> Building $IMAGE_NAME:$IMAGE_TAG in $registry"
az acr build \
  --registry "$registry" \
  --image "$IMAGE_NAME:$IMAGE_TAG" \
  --image "$IMAGE_NAME:latest" \
  --platform linux/amd64 \
  --build-arg "VERSION=$IMAGE_TAG" \
  --build-arg "REVISION=$(git rev-parse HEAD)" \
  .

echo "==> Container App"
outputs="$(DEPLOY_APP=true deploy)"
echo "Shop URL: $(jq -r .appUrl.value <<<"$outputs")"
