// Shopizer shop (React SPA) on Azure Container Apps.
//
// Resources (all in the target resource group):
//   - Log Analytics workspace          container logs
//   - Container Apps environment       Consumption plan
//   - Azure Container Registry         holds the image
//   - User-assigned managed identity   pulls from the registry (AcrPull)
//   - Container App                    external HTTPS ingress -> nginx :8080
//
// Deploy in two passes (infra/deploy.sh does this): first with
// deployApp=false to create the registry, then build the image into the
// registry, then again with deployApp=true.

targetScope = 'resourceGroup'

// ---------------------------------------------------------------- naming --

@description('Prefix for resource names (lowercase letters, digits, hyphens).')
@minLength(2)
@maxLength(12)
param namePrefix string = 'shopizer'

@description('Environment name used in resource names, e.g. dev, test, prod.')
@maxLength(8)
param environmentName string = 'dev'

@description('Azure region; defaults to the resource group\'s region.')
param location string = resourceGroup().location

@description('Tags applied to every resource.')
param tags object = {}

// ----------------------------------------------------------------- image --

@description('Create the Container App. false creates only the shared resources (first pass, before the image exists in the registry).')
param deployApp bool = true

@description('Repository name of the image in the registry.')
param imageName string = 'shopizer-shop-reactjs'

@description('Image tag to run, e.g. the git commit SHA.')
param imageTag string = 'latest'

// ----------------------------------------------------------- app settings --
// Written to window._env_ (public/env-config.js) when the container starts.

@description('URL of the Shopizer backend the browser calls (APP_BASE_URL), e.g. https://api.example.com. Its CORS settings must allow the Container App URL.')
param apiBaseUrl string

@description('API path prefix (APP_API_VERSION).')
param apiVersion string = '/api/v1/'

@description('Shopizer store code (APP_MERCHANT).')
param merchant string = 'DEFAULT'

@description('Products per category page (APP_PRODUCT_GRID_LIMIT).')
@minValue(1)
param productGridLimit int = 15

@description('Payment provider used at checkout (APP_PAYMENT_TYPE).')
@allowed([
  'STRIPE'
  'NUVEI'
])
param paymentType string = 'STRIPE'

@description('Theme color (APP_THEME_COLOR).')
param themeColor string = '#D1D1D1'

@description('APP_PRODUCTION flag.')
param production bool = true

// These end up in the browser too, but are kept as Container App secrets so
// they do not show in plain text in the app's configuration or deployments.
@secure()
@description('Stripe publishable key (APP_STRIPE_KEY). Empty: not set.')
param stripeKey string = ''

@secure()
@description('Google Maps API key (APP_MAP_API_KEY). Empty: not set.')
param mapApiKey string = ''

@secure()
@description('Nuvei terminal id (APP_NUVEI_TERMINAL_ID). Empty: not set.')
param nuveiTerminalId string = ''

@secure()
@description('Nuvei secret (APP_NUVEI_SECRET). Empty: not set.')
param nuveiSecret string = ''

// ----------------------------------------------------------------- sizing --

@description('CPU cores per replica (0.25 pairs with 0.5Gi on the Consumption plan).')
param cpu string = '0.25'

@description('Memory per replica.')
param memory string = '0.5Gi'

@description('Minimum replicas; 0 scales to zero when idle (cold start on the next request).')
@minValue(0)
@maxValue(300)
param minReplicas int = 1

@description('Maximum replicas.')
@minValue(1)
@maxValue(300)
param maxReplicas int = 5

@description('Concurrent HTTP requests per replica before scaling out.')
param concurrentRequests int = 100

@description('Log Analytics retention in days.')
@minValue(30)
@maxValue(730)
param logRetentionInDays int = 30

// ------------------------------------------------------------- variables --

var suffix = uniqueString(subscription().id, resourceGroup().id, namePrefix, environmentName)
var baseName = '${namePrefix}-${environmentName}'
var allTags = union(tags, {
  application: 'shopizer-shop'
  environment: environmentName
})

// ACR names: 5-50 alphanumerics, globally unique
var registryName = take(toLower(replace('cr${namePrefix}${environmentName}${suffix}', '-', '')), 50)
var containerAppName = take('ca-${baseName}-shop', 32)
var targetPort = 8080

// AcrPull built-in role
var acrPullRoleId = subscriptionResourceId('Microsoft.Authorization/roleDefinitions', '7f951dda-4ed3-4680-a7ca-43fe172d538d')

var secretSettings = filter([
  { name: 'stripe-key', env: 'APP_STRIPE_KEY', value: stripeKey }
  { name: 'map-api-key', env: 'APP_MAP_API_KEY', value: mapApiKey }
  { name: 'nuvei-terminal-id', env: 'APP_NUVEI_TERMINAL_ID', value: nuveiTerminalId }
  { name: 'nuvei-secret', env: 'APP_NUVEI_SECRET', value: nuveiSecret }
], s => !empty(s.value))

var plainEnv = [
  { name: 'APP_PRODUCTION', value: production ? 'true' : 'false' }
  { name: 'APP_BASE_URL', value: apiBaseUrl }
  { name: 'APP_API_VERSION', value: apiVersion }
  { name: 'APP_MERCHANT', value: merchant }
  { name: 'APP_PRODUCT_GRID_LIMIT', value: string(productGridLimit) }
  { name: 'APP_PAYMENT_TYPE', value: paymentType }
  { name: 'APP_THEME_COLOR', value: themeColor }
]

// ------------------------------------------------------------- resources --

resource logAnalytics 'Microsoft.OperationalInsights/workspaces@2023-09-01' = {
  name: 'log-${baseName}-${suffix}'
  location: location
  tags: allTags
  properties: {
    sku: {
      name: 'PerGB2018'
    }
    retentionInDays: logRetentionInDays
  }
}

resource environment 'Microsoft.App/managedEnvironments@2024-03-01' = {
  name: 'cae-${baseName}'
  location: location
  tags: allTags
  properties: {
    appLogsConfiguration: {
      destination: 'log-analytics'
      logAnalyticsConfiguration: {
        customerId: logAnalytics.properties.customerId
        sharedKey: logAnalytics.listKeys().primarySharedKey
      }
    }
    zoneRedundant: false
  }
}

resource registry 'Microsoft.ContainerRegistry/registries@2023-07-01' = {
  name: registryName
  location: location
  tags: allTags
  sku: {
    name: 'Basic'
  }
  properties: {
    // pulls use the managed identity; pushes use Entra ID (az acr build / login)
    adminUserEnabled: false
  }
}

resource pullIdentity 'Microsoft.ManagedIdentity/userAssignedIdentities@2023-01-31' = {
  name: 'id-${baseName}-acrpull'
  location: location
  tags: allTags
}

resource acrPull 'Microsoft.Authorization/roleAssignments@2022-04-01' = {
  name: guid(registry.id, pullIdentity.id, acrPullRoleId)
  scope: registry
  properties: {
    roleDefinitionId: acrPullRoleId
    principalId: pullIdentity.properties.principalId
    principalType: 'ServicePrincipal'
  }
}

resource containerApp 'Microsoft.App/containerApps@2024-03-01' = if (deployApp) {
  name: containerAppName
  location: location
  tags: allTags
  identity: {
    type: 'UserAssigned'
    userAssignedIdentities: {
      '${pullIdentity.id}': {}
    }
  }
  properties: {
    managedEnvironmentId: environment.id
    configuration: {
      activeRevisionsMode: 'Single'
      ingress: {
        external: true
        targetPort: targetPort
        transport: 'auto'
        allowInsecure: false
        traffic: [
          {
            latestRevision: true
            weight: 100
          }
        ]
      }
      registries: [
        {
          server: registry.properties.loginServer
          identity: pullIdentity.id
        }
      ]
      secrets: [for s in secretSettings: {
        name: s.name
        value: s.value
      }]
    }
    template: {
      containers: [
        {
          name: 'shop'
          image: '${registry.properties.loginServer}/${imageName}:${imageTag}'
          resources: {
            cpu: json(cpu)
            memory: memory
          }
          env: concat(plainEnv, map(secretSettings, s => {
            name: s.env
            secretRef: s.name
          }))
          probes: [
            {
              type: 'Startup'
              httpGet: {
                path: '/healthz'
                port: targetPort
              }
              periodSeconds: 3
              failureThreshold: 10
            }
            {
              type: 'Readiness'
              httpGet: {
                path: '/healthz'
                port: targetPort
              }
              periodSeconds: 10
              failureThreshold: 3
            }
            {
              type: 'Liveness'
              httpGet: {
                path: '/healthz'
                port: targetPort
              }
              periodSeconds: 30
              failureThreshold: 3
            }
          ]
        }
      ]
      scale: {
        minReplicas: minReplicas
        maxReplicas: maxReplicas
        rules: [
          {
            name: 'http-concurrency'
            http: {
              metadata: {
                concurrentRequests: string(concurrentRequests)
              }
            }
          }
        ]
      }
    }
  }
  // the identity must be able to pull before the first revision starts
  dependsOn: [
    acrPull
  ]
}

// --------------------------------------------------------------- outputs --

output registryName string = registry.name
output registryLoginServer string = registry.properties.loginServer
output containerAppName string = deployApp ? containerApp.name : ''
output appUrl string = deployApp ? 'https://${containerApp.properties.configuration.ingress.fqdn}' : ''
