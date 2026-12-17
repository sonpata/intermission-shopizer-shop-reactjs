using './main.bicep'

// Set APP_BASE_URL (and IMAGE_TAG on the second pass) in the shell before deploying.
param appBaseUrl = readEnvironmentVariable('APP_BASE_URL')
param imageTag = readEnvironmentVariable('IMAGE_TAG', '')
param appStripeKey = readEnvironmentVariable('APP_STRIPE_KEY', '')
param appMapApiKey = readEnvironmentVariable('APP_MAP_API_KEY', '')
