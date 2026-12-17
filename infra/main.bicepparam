// Parameters for infra/main.bicep, read from environment variables so the
// same file serves every environment (see infra/deploy.sh and the README).
using './main.bicep'

param namePrefix = readEnvironmentVariable('NAME_PREFIX', 'shopizer')
param environmentName = readEnvironmentVariable('ENVIRONMENT_NAME', 'dev')

param deployApp = bool(readEnvironmentVariable('DEPLOY_APP', 'true'))
param imageTag = readEnvironmentVariable('IMAGE_TAG', 'latest')

param apiBaseUrl = readEnvironmentVariable('APP_BASE_URL')
param merchant = readEnvironmentVariable('APP_MERCHANT', 'DEFAULT')
param paymentType = readEnvironmentVariable('APP_PAYMENT_TYPE', 'STRIPE')
param themeColor = readEnvironmentVariable('APP_THEME_COLOR', '#D1D1D1')

param stripeKey = readEnvironmentVariable('APP_STRIPE_KEY', '')
param mapApiKey = readEnvironmentVariable('APP_MAP_API_KEY', '')
param nuveiTerminalId = readEnvironmentVariable('APP_NUVEI_TERMINAL_ID', '')
param nuveiSecret = readEnvironmentVariable('APP_NUVEI_SECRET', '')

param minReplicas = int(readEnvironmentVariable('MIN_REPLICAS', '1'))
param maxReplicas = int(readEnvironmentVariable('MAX_REPLICAS', '5'))
