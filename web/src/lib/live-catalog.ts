import { services, type CatalogItem, type CatalogStatus, type PricingPlan } from './catalog'
import { LIVE_CATALOG_URL } from './live-catalog-url'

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
// Shared plans are matched by name, which the dashboard uses verbatim.
const sharedSlugs = new Set([
  'shared-hosting-directadmin', 'shared-hosting-cpanel', 'php-hosting', 'wordpress-hosting',
  'nodejs-hosting', 'python-hosting', 'laravel-hosting',
])
const pricedSlugs = new Set([...sharedSlugs, 'reseller-hosting-directadmin', 'email-hosting', 'lxc-vps-hosting'])

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function positive(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : null
}

/** Pure parser: returns null when the payload is not usable at all. */
export function parseLiveCatalog(payload: unknown): LiveCatalog | null {
  if (!isRecord(payload) || payload.currency !== 'USD') return null
  const live: LiveCatalog = { sharedPrices: new Map(), emailPrices: new Map(), lxcPrices: new Map(), freeOpen: null, freeVpsOpen: null }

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

function livePrice(live: LiveCatalog, names: Map<string, string>, slug: string, plan: PricingPlan): number | null {
  let value: number | undefined
  if (slug === 'reseller-hosting-directadmin') value = live.sharedPrices.get(resellerCodes[plan.name] ?? '')
  else if (slug === 'email-hosting') value = live.emailPrices.get(emailIds[plan.name] ?? '')
  else if (slug === 'lxc-vps-hosting') value = live.lxcPrices.get(lxcCodes[plan.name] ?? '')
  else if (sharedSlugs.has(slug)) value = live.sharedPrices.get(names.get(plan.name) ?? '')
  return positive(value)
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
              return price === null ? plan : { ...plan, price: `$${price.toFixed(2)}`, priceValue: price }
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

async function fetchPayload(): Promise<unknown> {
  try {
    const response = await fetch(LIVE_CATALOG_URL, {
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
  const payload = await fetchPayload()
  return payload ? applyLivePayload(services, payload) : services
}

// Pages render synchronously at build time: scripts/prerender.ts fetches the live catalog once
// (as Next.js did with fetch revalidate 600) and stores it here before rendering.
let current: CatalogItem[] = services

export function setLiveServices(items: CatalogItem[]) {
  current = items
}

/** The catalog the pages render with: live when the prerender could read it, static otherwise. */
export function liveServices(): CatalogItem[] {
  return current
}

export function findLiveCatalogItem(slug: string): CatalogItem | undefined {
  return current.find((item) => item.slug === slug)
}
