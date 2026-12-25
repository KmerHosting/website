// Network check (not part of the offline checks): the public dashboard catalog answers, in USD,
// with a payload the site can read. CI runs it in a separate job that may fail without blocking.
import { LIVE_PRICES_URL } from '../src/lib/live-catalog-url'
import { parseLiveCatalog } from '../src/lib/live-catalog'

const response = await fetch(LIVE_PRICES_URL, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(15_000) })
if (!response.ok) throw new Error(`Live catalog answered HTTP ${response.status}`)
const parsed = parseLiveCatalog(await response.json())
if (!parsed) throw new Error('Live catalog payload is not usable (expected currency USD and plan lists)')
if (parsed.domainPrices.size !== 18) console.warn(`::warning::Live catalog lists ${parsed.domainPrices.size} of the 18 domain prices`)
console.log(`Live catalog reachable: ${parsed.sharedPrices.size} shared, ${parsed.emailPrices.size} email, ${parsed.lxcPrices.size} LXC, ${parsed.domainPrices.size} domain prices.`)
