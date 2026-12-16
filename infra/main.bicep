// Shopizer shop frontend on Azure Container Apps.
//
// Resource-group scoped. Creates:
//   - Log Analytics workspace (container logs)
//   - Azure Container Registry (image store)
//   - user-assigned managed identity with AcrPull on the registry
//   - Container Apps environment (consumption)
//   - the container app itself (only when `imageTag` is set, so the first
//     deployment can create the registry before an image exists)

targetScope = 'resourceGroup'

@description('Base name used to derive resource names.')
@minLength(3)
@maxLength(20)
param appName string = 'shopizer-shop'

@description('Deployment environment, part of the resource names.')
@allowed(['dev', 'test', 'prod'])
param environmentName string = 'dev'

@description('Azure region for all resources.')
param location string = resourceGroup().location

@description('Image tag in the registry to run. Leave empty to deploy only the shared infrastructure (registry, environment).')
param imageTag string = ''

@description('Repository name of the image inside the registry.')
param imageRepository string = 'shopizer-shop-reactjs'

@description('Base URL of the Shopizer backend, as reachable from the browser (no trailing slash).')
param apiBaseUrl string

@description('Shopizer API path prefix.')
param apiVersion string = '/api/v1/'

@description('Shopizer merchant store code.')
param merchant string = 'DEFAULT'

@description('Number of products per category page.')
param productGridLimit int = 15

@description('Payment integration used by the checkout.')
@allowed(['STRIPE', 'NUVEI'])
param paymentType string = 'STRIPE'

@description('Stripe publishable key (pk_...). Public by design: it is delivered to the browser.')
param stripePublishableKey string = ''

@description('Google Maps browser API key. Public by design: restrict it by HTTP referrer.')
param mapApiKey string = ''

@description('Theme color (CSS color value).')
param themeColor string = '#D1D1D1'

@description('Additional APP_* settings, e.g. [{ name: \'APP_NUVEI_TERMINAL_ID\', value: \'...\' }]. Everything here ends up in the browser.')
param extraEnv array = []

@description('Minimum replicas. 0 enables scale-to-zero (cold start on first request).')
@minValue(0)
param minReplicas int = 1

@description('Maximum replicas.')
@minValue(1)
param maxReplicas int = 3

@description('vCPU per replica.')
param cpu string = '0.25'

@description('Memory per replica.')
param memory string = '0.5Gi'

@description('Registry SKU.')
@allowed(['Basic', 'Standard', 'Premium'])
param registrySku string = 'Basic'

@description('Log retention in days.')
param logRetentionInDays int = 30

@description('Tags applied to all resources.')
param tags object = {
  application: appName
  environment: environmentName
}

var suffix = '${appName}-${environmentName}'
// registry names: 5-50 alphanumeric characters, globally unique
var registryName = take('acr${replace(appName, '-', '')}${environmentName}${uniqueString(resourceGroup().id)}', 50)
var acrPullRoleId = '7f951dda-4ed3-4680-a7ca-43fe172d538d'

resource logs 'Microsoft.OperationalInsights/workspaces@2023-09-01' = {
  name: 'log-${suffix}'
  location: location
  tags: tags
  properties: {
    sku: { name: 'PerGB2018' }
    retentionInDays: logRetentionInDays
  }
}

resource registry 'Microsoft.ContainerRegistry/registries@2023-07-01' = {
  name: registryName
  location: location
  tags: tags
  sku: { name: registrySku }
  properties: {
    adminUserEnabled: false
  }
}

resource identity 'Microsoft.ManagedIdentity/userAssignedIdentities@2023-01-31' = {
  name: 'id-${suffix}'
  location: location
  tags: tags
}

resource acrPull 'Microsoft.Authorization/roleAssignments@2022-04-01' = {
  name: guid(registry.id, identity.id, acrPullRoleId)
  scope: registry
  properties: {
    principalId: identity.properties.principalId
    principalType: 'ServicePrincipal'
    roleDefinitionId: subscriptionResourceId('Microsoft.Authorization/roleDefinitions', acrPullRoleId)
  }
}

resource environment 'Microsoft.App/managedEnvironments@2024-03-01' = {
  name: 'cae-${suffix}'
  location: location
  tags: tags
  properties: {
    appLogsConfiguration: {
      destination: 'log-analytics'
      logAnalyticsConfiguration: {
        customerId: logs.properties.customerId
        sharedKey: logs.listKeys().primarySharedKey
      }
    }
  }
}

module app 'modules/container-app.bicep' = if (!empty(imageTag)) {
  name: 'container-app'
  // the identity must be able to pull before the first revision starts
  dependsOn: [acrPull]
  params: {
    name: 'ca-${suffix}'
    location: location
    tags: tags
    environmentId: environment.id
    identityId: identity.id
    registryServer: registry.properties.loginServer
    image: '${registry.properties.loginServer}/${imageRepository}:${imageTag}'
    minReplicas: minReplicas
    maxReplicas: maxReplicas
    cpu: cpu
    memory: memory
    env: concat([
      { name: 'APP_PRODUCTION', value: environmentName == 'prod' ? 'true' : 'false' }
      { name: 'APP_BASE_URL', value: apiBaseUrl }
      { name: 'APP_API_VERSION', value: apiVersion }
      { name: 'APP_MERCHANT', value: merchant }
      { name: 'APP_PRODUCT_GRID_LIMIT', value: string(productGridLimit) }
      { name: 'APP_PAYMENT_TYPE', value: paymentType }
      { name: 'APP_STRIPE_KEY', value: stripePublishableKey }
      { name: 'APP_MAP_API_KEY', value: mapApiKey }
      { name: 'APP_THEME_COLOR', value: themeColor }
    ], extraEnv)
  }
}

@description('Registry name, for `az acr build`.')
output registryName string = registry.name

@description('Registry login server.')
output registryLoginServer string = registry.properties.loginServer

@description('Image repository inside the registry.')
output imageRepository string = imageRepository

@description('Public URL of the shop (empty until an image tag is deployed).')
output appUrl string = !empty(imageTag) ? 'https://${app!.outputs.fqdn}' : ''
