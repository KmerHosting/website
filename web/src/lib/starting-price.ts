// "From $X" prices, read from the plans of a catalog item.
import type { CatalogItem } from '@/lib/catalog'

/** Lowest paid price of a service, or null when it has none. */
export function lowestPrice(item?: Pick<CatalogItem, 'pricing'>) {
  const values = item?.pricing?.flatMap((group) => group.plans.map((plan) => plan.priceValue)).filter((value): value is number => typeof value === 'number' && value > 0) ?? []
  return values.length ? Math.min(...values) : null
}

/**
 * The plans behind a "from" price, as JSON `[[key, price], ...]` (key null for a plan without a
 * live price), so
 * behaviors/live-prices.ts can show a lower or higher starting price from the live catalog.
 */
export function liveFrom(item: Pick<CatalogItem, 'pricing'> | undefined, price: number): Record<string, string> {
  const plans = item?.pricing?.flatMap((group) => group.plans).filter((plan) => typeof plan.priceValue === 'number' && plan.priceValue > 0) ?? []
  return {
    'data-kh-live-from': JSON.stringify(plans.map((plan) => [plan.liveKey ?? null, plan.priceValue])),
    'data-kh-live-price': price.toFixed(2),
  }
}
