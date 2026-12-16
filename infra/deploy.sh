#!/usr/bin/env bash
# Provision the Azure infrastructure, build the image in ACR and roll it out.
#
#   RESOURCE_GROUP=rg-shopizer-shop-dev LOCATION=westeurope \
#   APP_BASE_URL=https://api.example.com ./infra/deploy.sh
#
# Requires: Azure CLI (`az login` done, target subscription selected).
set -euo pipefail

RESOURCE_GROUP="${RESOURCE_GROUP:?set RESOURCE_GROUP}"
LOCATION="${LOCATION:-westeurope}"
PARAMS="${PARAMS:-$(dirname "$0")/main.bicepparam}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TAG="${IMAGE_TAG:-$(git -C "$ROOT" rev-parse --short HEAD 2>/dev/null || date +%Y%m%d%H%M%S)}"

deploy() {
  az deployment group create \
    --resource-group "$RESOURCE_GROUP" \
    --name "shop-${1}" \
    --parameters "$PARAMS" \
    --query "properties.outputs.${2}.value" --output tsv
}

echo "==> resource group $RESOURCE_GROUP ($LOCATION)"
az group create --name "$RESOURCE_GROUP" --location "$LOCATION" --output none

echo "==> infrastructure (registry, environment)"
# keep the running image, if any, while the shared infrastructure is updated
CURRENT_TAG="$(az containerapp list --resource-group "$RESOURCE_GROUP" \
  --query "[0].properties.template.containers[0].image" --output tsv 2>/dev/null | sed 's/.*://' || true)"
REGISTRY="$(IMAGE_TAG="$CURRENT_TAG" deploy infra registryName)"

echo "==> build image $TAG in $REGISTRY"
REPOSITORY="$(az deployment group show --resource-group "$RESOURCE_GROUP" --name shop-infra \
  --query properties.outputs.imageRepository.value --output tsv)"
az acr build --registry "$REGISTRY" --image "$REPOSITORY:$TAG" "$ROOT"

echo "==> roll out"
URL="$(IMAGE_TAG="$TAG" deploy app appUrl)"
echo "Shop is available at $URL"
