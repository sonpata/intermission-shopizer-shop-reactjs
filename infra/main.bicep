// Azure Container Apps hosting for the Shopizer React shop.
// The image is the React production build served by nginx on port 80.
// Deploy at resource-group scope; see infra/README.md.

@description('Prefix for resource names. Lowercase letters and digits only, 3-12 characters.')
@minLength(3)
@maxLength(12)
@pattern('^[a-z0-9]+$')
param namePrefix string = 'shop'

@description('Azure region. Defaults to the resource group location.')
param location string = resourceGroup().location

@description('Image to run. Use the placeholder for the first deployment, then the image pushed to the registry.')
param containerImage string = 'mcr.microsoft.com/k8se/quickstart:latest'

@description('Public base URL of the Shopizer backend API, as seen by the browser (APP_BASE_URL).')
param backendBaseUrl string

@description('Stripe key (APP_STRIPE_KEY). Pass a placeholder such as "unused" if not used.')
@secure()
param stripeKey string

@description('Nuvei secret (APP_NUVEI_SECRET). Pass a placeholder such as "unused" if not used.')
@secure()
param nuveiSecret string

@description('Google Maps API key (APP_MAP_API_KEY). Pass a placeholder such as "unused" if not used.')
@secure()
param mapApiKey string

param nuveiTerminalId string = ''
param paymentType string = 'STRIPE'
param merchant string = 'DEFAULT'
param productGridLimit string = '15'
param themeColor string = '#D1D1D1'

@minValue(0)
@maxValue(10)
param minReplicas int = 1

@minValue(1)
@maxValue(10)
param maxReplicas int = 3

var acrPullRoleId = '7f951dda-4ed3-4680-a7ca-43fe172d538d'
var registryName = toLower('${namePrefix}acr${uniqueString(resourceGroup().id)}')

resource logs 'Microsoft.OperationalInsights/workspaces@2023-09-01' = {
  name: '${namePrefix}-logs'
  location: location
  properties: {
    sku: { name: 'PerGB2018' }
    retentionInDays: 30
  }
}

resource registry 'Microsoft.ContainerRegistry/registries@2023-07-01' = {
  name: registryName
  location: location
  sku: { name: 'Basic' }
  properties: {
    adminUserEnabled: false
  }
}

// The container app pulls its image with this identity, so no registry passwords are stored.
resource pullIdentity 'Microsoft.ManagedIdentity/userAssignedIdentities@2023-01-31' = {
  name: '${namePrefix}-pull-id'
  location: location
}

resource acrPull 'Microsoft.Authorization/roleAssignments@2022-04-01' = {
  name: guid(registry.id, pullIdentity.id, acrPullRoleId)
  scope: registry
  properties: {
    roleDefinitionId: subscriptionResourceId('Microsoft.Authorization/roleDefinitions', acrPullRoleId)
    principalId: pullIdentity.properties.principalId
    principalType: 'ServicePrincipal'
  }
}

resource environment 'Microsoft.App/managedEnvironments@2024-03-01' = {
  name: '${namePrefix}-env'
  location: location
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

resource frontend 'Microsoft.App/containerApps@2024-03-01' = {
  name: '${namePrefix}-frontend'
  location: location
  identity: {
    type: 'UserAssigned'
    userAssignedIdentities: {
      '${pullIdentity.id}': {}
    }
  }
  dependsOn: [
    acrPull
  ]
  properties: {
    managedEnvironmentId: environment.id
    configuration: {
      activeRevisionsMode: 'Single'
      ingress: {
        external: true
        targetPort: 80
        transport: 'http'
        allowInsecure: false
      }
      registries: [
        {
          server: registry.properties.loginServer
          identity: pullIdentity.id
        }
      ]
      secrets: [
        { name: 'stripe-key', value: stripeKey }
        { name: 'nuvei-secret', value: nuveiSecret }
        { name: 'map-api-key', value: mapApiKey }
      ]
    }
    template: {
      containers: [
        {
          name: 'frontend'
          image: containerImage
          resources: {
            cpu: json('0.25')
            memory: '0.5Gi'
          }
          env: [
            { name: 'APP_PRODUCTION', value: 'true' }
            { name: 'APP_BASE_URL', value: backendBaseUrl }
            { name: 'APP_API_VERSION', value: '/api/v1/' }
            { name: 'APP_MERCHANT', value: merchant }
            { name: 'APP_PRODUCT_GRID_LIMIT', value: productGridLimit }
            { name: 'APP_NUVEI_TERMINAL_ID', value: nuveiTerminalId }
            { name: 'APP_PAYMENT_TYPE', value: paymentType }
            { name: 'APP_THEME_COLOR', value: themeColor }
            { name: 'APP_STRIPE_KEY', secretRef: 'stripe-key' }
            { name: 'APP_NUVEI_SECRET', secretRef: 'nuvei-secret' }
            { name: 'APP_MAP_API_KEY', secretRef: 'map-api-key' }
          ]
          probes: [
            {
              type: 'Liveness'
              httpGet: { path: '/healthz', port: 80 }
              periodSeconds: 30
            }
            {
              type: 'Readiness'
              httpGet: { path: '/healthz', port: 80 }
              periodSeconds: 10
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
                concurrentRequests: '50'
              }
            }
          }
        ]
      }
    }
  }
}

output registryName string = registry.name
output registryLoginServer string = registry.properties.loginServer
output appUrl string = 'https://${frontend.properties.configuration.ingress.fqdn}'
