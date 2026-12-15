// Live prices in the browser. The Rust server reads the public dashboard catalog every 10 minutes
// and lists every valid price by key at /api/live-catalog (server/src/live.rs). The pages were
// rendered with the prices of the last build; the pricing islands and the compare page read this
// list once per page view and show a price that has changed since. Nothing changes when the list
// cannot be read.
import type { PricingGroup, PricingPlan } from '@/lib/catalog'

export type LivePrices = Record<string, number>

const ENDPOINT = '/api/live-catalog'
let pending: Promise<LivePrices | null> | null = null

function positive(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : null
}

/** Keeps only valid prices; null when the answer has no price list. */
export function parseLivePrices(payload: unknown): LivePrices | null {
  if (typeof payload !== 'object' || payload === null || Array.isArray(payload)) return null
  const prices = (payload as { prices?: unknown }).prices
  if (typeof prices !== 'object' || prices === null || Array.isArray(prices)) return null
  const out: LivePrices = {}
  for (const [key, value] of Object.entries(prices)) {
    const price = positive(value)
    if (price !== null) out[key] = price
  }
  return out
}

/** The live prices, read once per page view (every island of the page shares the answer). */
export function fetchLivePrices(): Promise<LivePrices | null> {
  pending ??= fetch(ENDPOINT, { headers: { accept: 'application/json' }, credentials: 'same-origin' })
    .then((response) => (response.ok ? response.json() : null))
    .then(parseLivePrices)
    .catch(() => null)
  return pending
}

/** The live price of a plan when it differs from the one it shows, else null. */
export function changedPrice(plan: Pick<PricingPlan, 'liveKey' | 'priceValue'>, prices: LivePrices): number | null {
  if (!plan.liveKey) return null
  const price = positive(prices[plan.liveKey])
  if (price === null || price === plan.priceValue) return null
  return price
}

export type PriceChange = { group: number; plan: number; price: string; priceValue: number }

/** Every plan of the groups whose live price differs, as the overlay of lib/live-catalog.ts writes it. */
export function priceChanges(groups: readonly PricingGroup[], prices: LivePrices): PriceChange[] {
  const changes: PriceChange[] = []
  groups.forEach((group, groupIndex) => {
    group.plans.forEach((plan, planIndex) => {
      const price = changedPrice(plan, prices)
      if (price !== null) changes.push({ group: groupIndex, plan: planIndex, price: `$${price.toFixed(2)}`, priceValue: price })
    })
  })
  return changes
}

/** Reset between tests. */
export function resetLivePrices() {
  pending = null
}
