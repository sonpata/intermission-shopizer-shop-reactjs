// Azure Container Apps hosting for the Shopizer React storefront.
// Deployed in two passes: with imageTag empty it creates the platform (registry,
// identity, logs, environment); with imageTag set it also creates the app.
targetScope = 'resourceGroup'

@description('Prefix for resource names.')
@minLength(3)
@maxLength(20)
param name string = 'shopizer-shop'

param location string = resourceGroup().location

@description('Tag of the shop image in the registry. Leave empty on the first pass, before an image is pushed.')
param imageTag string = ''

@description('Public URL of the Shopizer backend, as reached from the shopper\'s browser. Use https.')
param appBaseUrl string

param appMerchant string = 'DEFAULT'
param appApiVersion string = '/api/v1/'
param appProduction bool = true
param appProductGridLimit int = 15
param appPaymentType string = 'STRIPE'
param appThemeColor string = '#D1D1D1'

// Everything below is written to env-config.js and is readable by any visitor.
// Only publishable or referrer-restricted keys belong here.
@description('Stripe publishable key (pk_...).')
param appStripeKey string = ''

@description('Google Maps browser key, restricted by HTTP referrer.')
param appMapApiKey string = ''

param appNuveiTerminalId string = ''

@minValue(0)
param minReplicas int = 1
@minValue(1)
param maxReplicas int = 3

var repository = 'shopizer-shop'
var registryName = take('${replace(name, '-', '')}${uniqueString(resourceGroup().id)}', 50)
var acrPullRoleId = subscriptionResourceId('Microsoft.Authorization/roleDefinitions', '7f951dda-4ed3-4680-a7ca-43fe172d538d')

var appSettings = {
  APP_PRODUCTION: string(appProduction)
  APP_BASE_URL: appBaseUrl
  APP_API_VERSION: appApiVersion
  APP_MERCHANT: appMerchant
  APP_PRODUCT_GRID_LIMIT: string(appProductGridLimit)
  APP_PAYMENT_TYPE: appPaymentType
  APP_STRIPE_KEY: appStripeKey
  APP_MAP_API_KEY: appMapApiKey
  APP_NUVEI_TERMINAL_ID: appNuveiTerminalId
  APP_THEME_COLOR: appThemeColor
}

resource logs 'Microsoft.OperationalInsights/workspaces@2023-09-01' = {
  name: '${name}-logs'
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
  properties: { adminUserEnabled: false }
}

resource identity 'Microsoft.ManagedIdentity/userAssignedIdentities@2023-01-31' = {
  name: '${name}-identity'
  location: location
}

resource acrPull 'Microsoft.Authorization/roleAssignments@2022-04-01' = {
  name: guid(registry.id, identity.id, acrPullRoleId)
  scope: registry
  properties: {
    roleDefinitionId: acrPullRoleId
    principalId: identity.properties.principalId
    principalType: 'ServicePrincipal'
  }
}

resource environment 'Microsoft.App/managedEnvironments@2024-03-01' = {
  name: '${name}-env'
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

resource app 'Microsoft.App/containerApps@2024-03-01' = if (!empty(imageTag)) {
  name: name
  location: location
  identity: {
    type: 'UserAssigned'
    userAssignedIdentities: { '${identity.id}': {} }
  }
  dependsOn: [acrPull]
  properties: {
    managedEnvironmentId: environment.id
    configuration: {
      activeRevisionsMode: 'Single'
      ingress: {
        external: true
        targetPort: 8080
        transport: 'auto'
        allowInsecure: false
      }
      registries: [
        {
          server: registry.properties.loginServer
          identity: identity.id
        }
      ]
    }
    template: {
      containers: [
        {
          name: 'shop'
          image: '${registry.properties.loginServer}/${repository}:${imageTag}'
          resources: {
            cpu: json('0.25')
            memory: '0.5Gi'
          }
          env: [for setting in items(appSettings): {
            name: setting.key
            value: setting.value
          }]
          probes: [
            {
              type: 'Liveness'
              httpGet: { path: '/healthz', port: 8080 }
              periodSeconds: 30
            }
            {
              type: 'Readiness'
              httpGet: { path: '/healthz', port: 8080 }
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
            name: 'http'
            http: { metadata: { concurrentRequests: '100' } }
          }
        ]
      }
    }
  }
}

output registryName string = registry.name
output appUrl string = empty(imageTag) ? '' : 'https://${app.?properties.configuration.ingress.fqdn ?? ''}'
