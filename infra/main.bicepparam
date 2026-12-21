using './main.bicep'

// Example values only. No real secrets here; pass secure values at deploy time.
param namePrefix = 'shopizer'
param appBaseUrl = 'https://shopizer-api.example.com'
param appApiVersion = '/api/v1/'
param appMerchant = 'DEFAULT'
param appProductGridLimit = '15'
param appPaymentType = 'STRIPE'
param appStripeKey = ''          // Stripe PUBLISHABLE key (pk_...)
param appNuveiTerminalId = ''
param appMapApiKey = ''          // secure; prefer passing on the command line
param appNuveiSecret = ''        // DO NOT SET: exposed to browsers via env-config.js
param appThemeColor = '#D1D1D1'

// Step 1 uses the placeholder image. Step 2: image = '<acr>.azurecr.io/shopizer-shop:<tag>', useAcr = true
param image = 'mcr.microsoft.com/k8se/quickstart:latest'
param useAcr = false
