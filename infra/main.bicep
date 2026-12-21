// Shopizer Shop (React SPA served by nginx) on Azure Container Apps.
// Scope: resource group.  Deploy: az deployment group create -g <rg> -f infra/main.bicep -p infra/main.parameters.json
// See infra/README.md for the 2-step (placeholder image -> real image) flow.
targetScope = 'resourceGroup'

// ---------------------------------------------------------------- general
@description('Azure region. Defaults to the resource group location.')
param location string = resourceGroup().location

@description('Name prefix / environment name used for all resources (2-12 chars, lowercase letters and digits).')
@minLength(2)
@maxLength(12)
param namePrefix string = 'shopizer'

@description('Full image reference. Default is a public placeholder (listens on port 80) so the first deployment works before an image is pushed. Deploy for real with image=<acr>.azurecr.io/shopizer-shop:<tag> and useAcr=true.')
param image string = 'mcr.microsoft.com/k8se/quickstart:latest'

@description('Set true once "image" lives in the ACR created by this template. Adds the ACR registry (managed identity pull) and enables the health probes and targetPort. While false, ingress targets port 80 (the placeholder) and probes are omitted.')
param useAcr bool = false

@description('Container port nginx listens on (non-root => 8080). Used when useAcr is true.')
@minValue(1)
@maxValue(65535)
param targetPort int = 8080

@description('Health endpoint served by nginx in the image (returns 200). Used for liveness and readiness probes when useAcr is true.')
param healthPath string = '/healthz'

@description('vCPU per replica (Container Apps allowed combinations apply, e.g. 0.25 with 0.5Gi).')
param cpu string = '0.25'

@description('Memory per replica, e.g. 0.5Gi.')
param memory string = '0.5Gi'

@minValue(0)
param minReplicas int = 0

@minValue(1)
param maxReplicas int = 3

@description('Concurrent HTTP requests per replica that trigger scale-out.')
param concurrentRequests int = 50

@description('Log Analytics retention in days.')
@minValue(30)
@maxValue(730)
param logRetentionDays int = 30

// ---------------------------------------------------------------- app config (-> env-config.js, window._env_)
// NOTE: everything below is delivered to browsers via env-config.js. Nothing here is truly secret.
@description('Production flag.')
param appProduction string = 'true'

@description('URL of the external Shopizer Java backend API, e.g. https://api.example.com. Required, no default.')
@minLength(8)
param appBaseUrl string

@description('API version path.')
param appApiVersion string = '/api/v1/'

@description('Shopizer merchant store code.')
param appMerchant string = 'DEFAULT'

@description('Product grid page size.')
param appProductGridLimit string = '15'

@description('Map API key (browser key; restrict it by HTTP referrer in the provider console). Stored as a Container App secret, but still exposed in env-config.js.')
@secure()
param appMapApiKey string = ''

@description('Nuvei terminal id (public identifier).')
param appNuveiTerminalId string = ''

// WARNING: a payment SECRET must never be given to a browser app. Whatever is set here is written to
// env-config.js and is readable by every visitor. Leave this EMPTY; keep payment secrets on the backend.
@description('DO NOT SET. A payment secret must not be given to a browser app (exposed via env-config.js). Leave empty.')
@secure()
param appNuveiSecret string = ''

@description('Payment provider type.')
param appPaymentType string = 'STRIPE'

@description('Stripe PUBLISHABLE key (pk_...). Never put a secret key (sk_...) here.')
param appStripeKey string = ''

@description('Theme colour.')
param appThemeColor string = '#D1D1D1'

// ---------------------------------------------------------------- variables
var acrPullRoleId = '7f951dda-4ed3-4680-a7ca-43fe172d538d'
var effectiveTargetPort = useAcr ? targetPort : 80
var hasMapKey = !empty(appMapApiKey)
var hasNuveiSecret = !empty(appNuveiSecret)

var secrets = concat(
  hasMapKey ? [ { name: 'app-map-api-key', value: appMapApiKey } ] : [],
  hasNuveiSecret ? [ { name: 'app-nuvei-secret', value: appNuveiSecret } ] : []
)

var envVars = [
  { name: 'APP_PRODUCTION', value: appProduction }
  { name: 'APP_BASE_URL', value: appBaseUrl }
  { name: 'APP_API_VERSION', value: appApiVersion }
  { name: 'APP_MERCHANT', value: appMerchant }
  { name: 'APP_PRODUCT_GRID_LIMIT', value: appProductGridLimit }
  hasMapKey ? { name: 'APP_MAP_API_KEY', secretRef: 'app-map-api-key' } : { name: 'APP_MAP_API_KEY', value: '' }
  { name: 'APP_NUVEI_TERMINAL_ID', value: appNuveiTerminalId }
  hasNuveiSecret ? { name: 'APP_NUVEI_SECRET', secretRef: 'app-nuvei-secret' } : { name: 'APP_NUVEI_SECRET', value: '' }
  { name: 'APP_PAYMENT_TYPE', value: appPaymentType }
  { name: 'APP_STRIPE_KEY', value: appStripeKey }
  { name: 'APP_THEME_COLOR', value: appThemeColor }
]

var probes = [
  {
    type: 'Liveness'
    httpGet: { path: healthPath, port: targetPort }
    initialDelaySeconds: 5
    periodSeconds: 15
    failureThreshold: 3
    timeoutSeconds: 3
  }
  {
    type: 'Readiness'
    httpGet: { path: healthPath, port: targetPort }
    initialDelaySeconds: 3
    periodSeconds: 10
    failureThreshold: 3
    timeoutSeconds: 3
  }
]

// ---------------------------------------------------------------- resources
resource logAnalytics 'Microsoft.OperationalInsights/workspaces@2023-09-01' = {
  name: '${namePrefix}-logs'
  location: location
  properties: {
    sku: { name: 'PerGB2018' }
    retentionInDays: logRetentionDays
  }
}

resource acr 'Microsoft.ContainerRegistry/registries@2023-07-01' = {
  name: '${namePrefix}${uniqueString(resourceGroup().id)}'
  location: location
  sku: { name: 'Basic' }
  properties: {
    adminUserEnabled: false
  }
}

resource identity 'Microsoft.ManagedIdentity/userAssignedIdentities@2023-01-31' = {
  name: '${namePrefix}-id'
  location: location
}

resource acrPull 'Microsoft.Authorization/roleAssignments@2022-04-01' = {
  name: guid(acr.id, identity.id, acrPullRoleId)
  scope: acr
  properties: {
    roleDefinitionId: subscriptionResourceId('Microsoft.Authorization/roleDefinitions', acrPullRoleId)
    principalId: identity.properties.principalId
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
        customerId: logAnalytics.properties.customerId
        sharedKey: logAnalytics.listKeys().primarySharedKey
      }
    }
  }
}

resource app 'Microsoft.App/containerApps@2024-03-01' = {
  name: '${namePrefix}-app'
  location: location
  identity: {
    type: 'UserAssigned'
    userAssignedIdentities: {
      '${identity.id}': {}
    }
  }
  properties: {
    managedEnvironmentId: environment.id
    configuration: {
      activeRevisionsMode: 'Single'
      ingress: {
        external: true
        targetPort: effectiveTargetPort
        transport: 'auto'
        allowInsecure: false
        traffic: [
          {
            latestRevision: true
            weight: 100
          }
        ]
      }
      registries: useAcr ? [
        {
          server: acr.properties.loginServer
          identity: identity.id
        }
      ] : []
      secrets: secrets
    }
    template: {
      containers: [
        {
          name: 'shopizer-shop'
          image: image
          env: envVars
          resources: {
            cpu: json(cpu)
            memory: memory
          }
          probes: useAcr ? probes : []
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
  // Ensure AcrPull exists before the first image pull.
  dependsOn: [
    acrPull
  ]
}

// ---------------------------------------------------------------- outputs
output appUrl string = 'https://${app.properties.configuration.ingress.fqdn}'
output appFqdn string = app.properties.configuration.ingress.fqdn
output acrLoginServer string = acr.properties.loginServer
output acrName string = acr.name
output identityResourceId string = identity.id
output environmentName string = environment.name
output containerAppName string = app.name
