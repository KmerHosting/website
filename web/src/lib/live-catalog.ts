import { services, type CatalogItem, type CatalogStatus, type PricingPlan } from './catalog'
import { LIVE_CATALOG_URL, LIVE_PRICES_URL } from './live-catalog-url'
import { liveFeatures } from './live-prices'

/**
 * Live catalog overlay. The static catalog in ./catalog.ts is always the base;
 * live values from the public dashboard catalog only replace a value when they
 * are valid (finite, positive) for a known plan. Any failure returns the static
 * catalog unchanged.
 */
export { LIVE_CATALOG_URL }
const FETCH_TIMEOUT_MS = 2000

export type LiveCatalog = {
  sharedPrices: Map<string, number>
  emailPrices: Map<string, number>
  lxcPrices: Map<string, number>
  /** By key: `domain:<tld>`, `domain-renewal:<tld>`, `domain-transfer:<tld>`. */
  domainPrices: Map<string, number>
  freeOpen: boolean | null
  freeVpsOpen: boolean | null
}

const resellerCodes: Record<string, string> = {
  Launch: 'da-reseller-launch',
  Scale: 'da-reseller-scale',
  Pro: 'da-reseller-pro',
  Agency: 'da-reseller-agency',
  Unlimited: 'da-reseller-unlimited',
}
const emailIds: Record<string, string> = {
  'Mail Starter': 'starter',
  'Mail Plus': 'plus',
  'Mail Pro': 'pro',
  'Mail Enterprise': 'enterprise',
}
const lxcCodes: Record<string, string> = {
  'Tiny 512': 't512',
  'Tiny 1G': 't1g',
  'Tiny 2G': 't2g',
  'Tiny 4G': 't4g',
  'Tiny 8G': 't8g',
  'Tiny 12G': 't12g',
  'Tiny 16G': 't16g',
}
// The extensions with a price card (domainPricing in lib/catalog.ts; DOMAIN_TLDS in server/src/live.rs).
const domainTlds = new Set(['.com', '.net', '.org', '.io', '.co', '.dev'])
// Shared plans are matched by name, which the dashboard uses verbatim.
const sharedSlugs = new Set([
  'shared-hosting-directadmin', 'shared-hosting-cpanel', 'php-hosting', 'wordpress-hosting',
  'nodejs-hosting', 'python-hosting', 'laravel-hosting',
])
const pricedSlugs = new Set([...sharedSlugs, 'reseller-hosting-directadmin', 'email-hosting', 'lxc-vps-hosting', 'domain-registration'])

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function positive(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : null
}

/** Pure parser: returns null when the payload is not usable at all. */
export function parseLiveCatalog(payload: unknown): LiveCatalog | null {
  if (!isRecord(payload) || payload.currency !== 'USD') return null
  const live: LiveCatalog = { sharedPrices: new Map(), emailPrices: new Map(), lxcPrices: new Map(), domainPrices: new Map(), freeOpen: null, freeVpsOpen: null }

  if (Array.isArray(payload.sharedHosting)) {
    for (const plan of payload.sharedHosting) {
      if (!isRecord(plan) || typeof plan.code !== 'string') continue
      if (plan.code === 'free-da') {
        if (typeof plan.open === 'boolean') live.freeOpen = plan.open
        continue
      }
      const micros = positive(plan.monthly_price_micros)
      if (micros !== null) live.sharedPrices.set(plan.code, micros / 1_000_000)
    }
  }
  const email = payload.emailHosting
  if (isRecord(email) && Array.isArray(email.plans)) {
    for (const plan of email.plans) {
      if (!isRecord(plan) || typeof plan.id !== 'string') continue
      const price = positive(plan.monthly_price)
      if (price !== null) live.emailPrices.set(plan.id, price)
    }
  }
  if (Array.isArray(payload.lxc)) {
    for (const plan of payload.lxc) {
      if (!isRecord(plan) || typeof plan.code !== 'string') continue
      if (plan.code === 'free') {
        if (typeof plan.open === 'boolean') live.freeVpsOpen = plan.open
        continue
      }
      const price = positive(plan.price)
      if (price !== null) live.lxcPrices.set(plan.code, price)
    }
  }
  if (Array.isArray(payload.domains)) {
    for (const domain of payload.domains) {
      if (!isRecord(domain) || typeof domain.tld !== 'string' || !domainTlds.has(domain.tld)) continue
      for (const [prefix, value] of [['domain', domain.registration], ['domain-renewal', domain.renewal], ['domain-transfer', domain.transfer]] as const) {
        const price = positive(value)
        if (price !== null) live.domainPrices.set(`${prefix}:${domain.tld}`, price)
      }
    }
  }
  return live
}

function sharedNameMap(payload: unknown): Map<string, string> {
  const map = new Map<string, string>()
  if (isRecord(payload) && Array.isArray(payload.sharedHosting)) {
    for (const plan of payload.sharedHosting) {
      if (isRecord(plan) && typeof plan.code === 'string' && typeof plan.name === 'string') map.set(plan.name, plan.code)
    }
  }
  return map
}

/**
 * Key of a plan's price in the live catalog, as the Rust server lists them in /api/live-catalog
 * (server/src/live.rs): `shared:<code>`, `shared-name:<plan name>`, `email:<id>`, `lxc:<code>`,
 * `domain:<tld>`.
 */
export function liveKeyFor(slug: string, planName: string): string | undefined {
  if (slug === 'reseller-hosting-directadmin') return resellerCodes[planName] ? `shared:${resellerCodes[planName]}` : undefined
  if (slug === 'email-hosting') return emailIds[planName] ? `email:${emailIds[planName]}` : undefined
  if (slug === 'lxc-vps-hosting') return lxcCodes[planName] ? `lxc:${lxcCodes[planName]}` : undefined
  if (sharedSlugs.has(slug)) return `shared-name:${planName}`
  if (slug === 'domain-registration') return domainTlds.has(planName) ? `domain:${planName}` : undefined
  return undefined
}

/** Keys of the renewal and transfer prices, in the order of the features of a domain card. */
function liveFeatureKeysFor(slug: string, planName: string): string[] | undefined {
  if (slug !== 'domain-registration' || !domainTlds.has(planName)) return undefined
  return [`domain-renewal:${planName}`, `domain-transfer:${planName}`]
}

/** Every valid live price by key (the same map the Rust server builds); null for an unusable payload. */
export function livePriceMap(payload: unknown): Record<string, number> | null {
  const live = parseLiveCatalog(payload)
  if (!live) return null
  const prices: Record<string, number> = {}
  for (const [code, price] of live.sharedPrices) prices[`shared:${code}`] = price
  for (const [name, code] of sharedNameMap(payload)) {
    const price = live.sharedPrices.get(code)
    if (price !== undefined) prices[`shared-name:${name}`] = price
  }
  for (const [id, price] of live.emailPrices) prices[`email:${id}`] = price
  for (const [code, price] of live.lxcPrices) prices[`lxc:${code}`] = price
  for (const [key, price] of live.domainPrices) prices[key] = price
  return Object.fromEntries(Object.entries(prices).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)))
}

function livePrice(live: LiveCatalog, names: Map<string, string>, slug: string, plan: PricingPlan): number | null {
  let value: number | undefined
  if (slug === 'reseller-hosting-directadmin') value = live.sharedPrices.get(resellerCodes[plan.name] ?? '')
  else if (slug === 'email-hosting') value = live.emailPrices.get(emailIds[plan.name] ?? '')
  else if (slug === 'lxc-vps-hosting') value = live.lxcPrices.get(lxcCodes[plan.name] ?? '')
  else if (slug === 'domain-registration') value = live.domainPrices.get(`domain:${plan.name}`)
  else if (sharedSlugs.has(slug)) value = live.sharedPrices.get(names.get(plan.name) ?? '')
  return positive(value)
}

/** The catalog with the live price key on every plan that has one. */
export function withLiveKeys(items: CatalogItem[]): CatalogItem[] {
  return items.map((item) => {
    if (!item.pricing || !pricedSlugs.has(item.slug)) return item
    return {
      ...item,
      pricing: item.pricing.map((group) => ({
        ...group,
        plans: group.plans.map((plan) => {
          const liveKey = liveKeyFor(item.slug, plan.name)
          const liveFeatureKeys = liveFeatureKeysFor(item.slug, plan.name)
          return liveKey ? { ...plan, liveKey, ...(liveFeatureKeys ? { liveFeatureKeys } : {}) } : plan
        }),
      })),
    }
  })
}

/**
 * The payload with Free Hosting and Free VPS set open or closed: the renderer uses it to write one
 * set of pages for each availability, and the Rust server serves the set that matches the live
 * catalog. A missing payload becomes one that only carries the two flags.
 */
export function withAvailability(payload: unknown, freeOpen: boolean, freeVpsOpen: boolean): unknown {
  const base: Record<string, unknown> = isRecord(payload) && payload.currency === 'USD' ? payload : { currency: 'USD' }
  const shared = Array.isArray(base.sharedHosting) ? base.sharedHosting.filter((plan) => !(isRecord(plan) && plan.code === 'free-da')) : []
  const lxc = Array.isArray(base.lxc) ? base.lxc.filter((plan) => !(isRecord(plan) && plan.code === 'free')) : []
  return {
    ...base,
    sharedHosting: [...shared, { code: 'free-da', open: freeOpen }],
    lxc: [...lxc, { code: 'free', open: freeVpsOpen }],
  }
}

/** Pure: apply a raw live payload to a service list without mutating it. Never throws. */
export function applyLivePayload(base: CatalogItem[], payload: unknown): CatalogItem[] {
  try {
    const live = parseLiveCatalog(payload)
    if (!live) return base
    const names = sharedNameMap(payload)
    return base.map((item) => {
      let next = item
      if (item.pricing && pricedSlugs.has(item.slug)) {
        next = {
          ...next,
          pricing: item.pricing.map((group) => ({
            ...group,
            plans: group.plans.map((plan) => {
              const price = livePrice(live, names, item.slug, plan)
              const priced = price === null ? plan : { ...plan, price: `$${price.toFixed(2)}`, priceValue: price }
              const keys = liveFeatureKeysFor(item.slug, plan.name)
              return keys ? { ...priced, features: liveFeatures(plan.features, keys, Object.fromEntries(live.domainPrices)) } : priced
            }),
          })),
        }
      }
      if (item.slug === 'free-hosting' && live.freeOpen !== null) {
        const status: CatalogStatus | undefined = live.freeOpen ? undefined : 'out-of-stock'
        next = { ...next, status }
      }
      if (item.slug === 'free-vps' && live.freeVpsOpen !== null) {
        const status: CatalogStatus | undefined = live.freeVpsOpen ? undefined : 'out-of-stock'
        next = { ...next, status }
      }
      return next
    })
  } catch {
    return base
  }
}

/** The raw live catalog, or null when it cannot be read. */
export async function fetchLivePayload(): Promise<unknown> {
  try {
    const response = await fetch(LIVE_PRICES_URL, {
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      headers: { accept: 'application/json' },
    })
    if (!response.ok) return null
    return await response.json()
  } catch {
    return null
  }
}

/** Static catalog with live prices and Free Hosting / Free VPS availability. Never throws. */
export async function getLiveServices(): Promise<CatalogItem[]> {
  const payload = await fetchLivePayload()
  return payload ? applyLivePayload(services, payload) : services
}

// Pages render synchronously at build time: scripts/prerender.ts fetches the live catalog once
// and stores it here before rendering each set of pages. Every plan carries its live price key,
// so the islands can follow price changes (lib/live-prices.ts).
let current: CatalogItem[] = withLiveKeys(services)

export function setLiveServices(items: CatalogItem[]) {
  current = withLiveKeys(items)
}

/** The catalog the pages render with: live when the prerender could read it, static otherwise. */
export function liveServices(): CatalogItem[] {
  return current
}

export function findLiveCatalogItem(slug: string): CatalogItem | undefined {
  return current.find((item) => item.slug === slug)
}
