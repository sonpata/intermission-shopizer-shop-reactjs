using './main.bicep'

// Values here are examples; override on the command line or copy this file
// per environment (e.g. prod.bicepparam).

param appName = 'shopizer-shop'
param environmentName = 'dev'

// set by infra/deploy.sh; empty = infrastructure only
param imageTag = readEnvironmentVariable('IMAGE_TAG', '')

// Shopizer backend as seen from the browser. The backend must allow the
// container app's origin via CORS.
param apiBaseUrl = readEnvironmentVariable('APP_BASE_URL', 'http://localhost:8080')
param merchant = 'DEFAULT'

param paymentType = 'STRIPE'
param stripePublishableKey = readEnvironmentVariable('APP_STRIPE_KEY', '')
param mapApiKey = readEnvironmentVariable('APP_MAP_API_KEY', '')

param minReplicas = 1
param maxReplicas = 3
