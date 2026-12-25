// The public dashboard catalog function. Kept apart so client components can use the address
// without pulling the whole catalog into the browser bundle.
export const LIVE_CATALOG_URL = 'https://igihzeyfgwhnuiflamvn.supabase.co/functions/v1/dashboard-public-catalog'

// Prices for the website: the domain list holds only the extensions with a price card.
export const LIVE_PRICES_URL = `${LIVE_CATALOG_URL}?tlds=.com,.net,.org,.io,.co,.dev`
