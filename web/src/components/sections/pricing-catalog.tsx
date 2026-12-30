// Server side of the pricing catalog: picks the groups from the live catalog (read once per
// render), localizes them and resolves order links and demos, then renders the island.
import type { KmerLocale } from '@/lib/locales'
import type { CatalogItem, PricingCategory } from '@/lib/catalog'
import { isCatalogUnavailable } from '@/lib/catalog'
import { getCatalogStatus } from '@/lib/catalog-availability'
import { liveServices } from '@/lib/live-catalog'
import { getCatalogDisplayItem } from '@/lib/catalog-display'
import { localizeCatalogValue } from '@/lib/catalog-i18n'
import { freeDomainOffer } from '@/lib/free-domain-i18n'
import { getVisiblePricingNote } from '@/lib/pricing'
import { pricingCopy } from '@/lib/pricing-i18n'
import { orderCopy } from '@/lib/order-i18n'
import { orderLink } from '@/lib/order-links'
import { panelDemoForGroup, type PanelDemo } from '@/lib/panel-demos'
import { panelDemoText } from '@/lib/legal-index-i18n'
import { publicPagesCopy } from '@/lib/public-pages-i18n'
import { island } from '@/island'
import { PricingCatalog as PricingCatalogIsland, type PricingEntry } from '@/components/pricing-catalog'

const PricingIsland = island('PricingCatalog', PricingCatalogIsland)

const featuredServiceSlugs = [
  'shared-hosting-directadmin',
  'shared-hosting-cpanel',
  'lxc-vps-hosting',
  'email-hosting',
  'domain-registration',
] as const

type BaseEntry = Omit<PricingEntry, 'demo' | 'links' | 'offer'>

function pricingEntries(items: CatalogItem[]): BaseEntry[] {
  return items
    .filter((item) => !isCatalogUnavailable(getCatalogStatus(item)))
    .flatMap((catalogItem) => {
      const item = getCatalogDisplayItem(catalogItem)
      const category: PricingCategory = item.pricingCategory ?? 'Other'
      return (item.pricing ?? []).map((group) => ({
        group,
        serviceSlug: item.slug,
        category,
        note: getVisiblePricingNote(group),
      }))
    })
}

function pricingFor(catalog: CatalogItem[], compact: boolean) {
  if (!compact) return pricingEntries(catalog)
  return featuredServiceSlugs.flatMap((slug) => {
    const item = catalog.find((candidate) => candidate.slug === slug)
    return item ? pricingEntries([item]) : []
  })
}

/** The demo of a group, matched on its English title, with the names of the logins translated. */
function demoFor(group: PricingEntry['group'], locale: KmerLocale): PanelDemo | null {
  const demo = panelDemoForGroup(group.title)
  if (!demo?.credentials || locale === 'en') return demo
  const labels: Record<string, string> = {
    'User account': panelDemoText(locale, 2, 'User account'),
    'Reseller account': panelDemoText(locale, 3, 'Reseller account'),
    Password: panelDemoText(locale, 4, 'Password'),
    Email: publicPagesCopy(locale).emailAddress,
  }
  return { ...demo, credentials: demo.credentials.map(({ label, value }) => ({ label: labels[label] ?? label, value })) }
}

export function PricingCatalogSection(props: { locale: KmerLocale; compact?: boolean }) {
  const { groupsShown: _groupsShown, ...copy } = pricingCopy(props.locale)
  const compact = props.compact ?? false
  // Links come from the localized groups, as the React client computed them.
  const source = pricingFor(liveServices(), compact)
  const entries: PricingEntry[] = localizeCatalogValue(source, props.locale).map((entry, index) => {
    const status = entry.group.status ?? 'available'
    const unavailable = status === 'coming-soon' || status === 'out-of-stock'
    return {
      ...entry,
      offer: unavailable ? null : freeDomainOffer(entry.serviceSlug, props.locale),
      demo: unavailable ? null : demoFor(source[index].group, props.locale),
      links: entry.group.plans.map((plan) => orderLink(entry.serviceSlug, entry.group, plan)),
    }
  })
  return (
    <PricingIsland
      compact={compact}
      entries={entries}
      locale={props.locale}
      copy={copy}
      order={orderCopy(props.locale)}
    />
  )
}
