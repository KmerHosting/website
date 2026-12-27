import type { CatalogItem, PricingPlan } from '@/lib/catalog'
import { isCatalogUnavailable } from '@/lib/catalog'
import { getCatalogStatus } from '@/lib/catalog-availability'

const siteUrl = 'https://kmerhosting.com'
const organizationId = `${siteUrl}/#organization`

export type PricedPlan = { group: string; plan: PricingPlan; orderUrl: string }

/** Plans with a USD price that can be ordered now (the item and its pricing group are available). */
export function orderablePlans(item: CatalogItem): PricedPlan[] {
  if (isCatalogUnavailable(getCatalogStatus(item))) return []
  return (item.pricing ?? [])
    .filter((group) => !isCatalogUnavailable(group.status))
    .flatMap((group) => group.plans
      .filter((plan) => typeof plan.priceValue === 'number' && Number.isFinite(plan.priceValue))
      .map((plan) => ({ group: group.title, plan, orderUrl: group.externalUrl ?? item.externalUrl ?? `${siteUrl}/services/${item.slug}` })))
}

/** Lowest orderable price in USD, or null when nothing can be ordered. */
export function startingPrice(item: CatalogItem): number | null {
  const prices = orderablePlans(item).map(({ plan }) => Number(plan.priceValue))
  return prices.length > 0 ? Math.min(...prices) : null
}

function money(value: number) {
  return value.toFixed(2)
}

/**
 * schema.org node for one catalog entry. An entry that can be ordered is a Product with an
 * AggregateOffer built from its real plans (USD, in stock). An entry that is out of stock or coming
 * soon has no price to state, so it is described as a Service without offers.
 */
export function catalogItemStructuredData(item: CatalogItem, url: string, name = item.name, description = item.description) {
  const plans = orderablePlans(item)
  if (plans.length === 0) {
    return {
      '@type': 'Service',
      '@id': `${url}#service`,
      name,
      description,
      url,
      serviceType: item.name,
      provider: { '@id': organizationId },
    }
  }
  const prices = plans.map(({ plan }) => Number(plan.priceValue))
  // Free VPS places are limited and given on request.
  const availability = `https://schema.org/${item.slug === 'free-vps' ? 'LimitedAvailability' : 'InStock'}`
  return {
    '@type': 'Product',
    '@id': `${url}#product`,
    name,
    description,
    url,
    category: item.pricingCategory === 'Domains' ? 'Domain registration' : item.pricingCategory === 'Email' ? 'Email hosting' : 'Web hosting',
    brand: { '@type': 'Brand', name: 'KmerHosting' },
    offers: {
      '@type': 'AggregateOffer',
      priceCurrency: 'USD',
      lowPrice: money(Math.min(...prices)),
      highPrice: money(Math.max(...prices)),
      offerCount: plans.length,
      availability,
      seller: { '@id': organizationId },
      offers: plans.map(({ group, plan, orderUrl }) => ({
        '@type': 'Offer',
        name: `${group} - ${plan.name}`,
        price: money(Number(plan.priceValue)),
        priceCurrency: 'USD',
        ...(plan.cadence === '/month'
          ? { priceSpecification: { '@type': 'UnitPriceSpecification', price: money(Number(plan.priceValue)), priceCurrency: 'USD', unitCode: 'MON', referenceQuantity: { '@type': 'QuantitativeValue', value: 1, unitCode: 'MON' } } }
          : {}),
        availability,
        url: orderUrl,
      })),
    },
  }
}
