// Service detail page (app/services/[slug]/page.tsx), prerendered for every catalog slug.
import type { Metadata } from '@/seo/metadata'
import { localizedMetadata, requestLocale } from '@/lib/seo-metadata'
import { CatalogDetailPage } from '@/components/catalog-detail-page'
import { localizeCatalogItem } from '@/lib/catalog-i18n'
import { findCatalogItem } from '@/lib/catalog'
import { findLiveCatalogItem } from '@/lib/live-catalog'
import { getCatalogDisplayItem } from '@/lib/catalog-display'
import { homeCatalogDescription } from '@/lib/home-catalog-i18n'
import { homeCatalogName } from '@/lib/home-catalog-names-i18n'
import { canonicalLandingFor } from '@/lib/service-landing'
import { requestParams } from '@/request'

export function meta(): Metadata {
  const catalogItem = findCatalogItem(requestParams().slug)
  if (!catalogItem) return {}
  const item = getCatalogDisplayItem(catalogItem)
  const locale = requestLocale()
  const name = homeCatalogName(locale, item.slug, item.name)
  // The Free VPS states its price and limits in every language.
  const description = item.slug === 'free-vps'
    ? localizeCatalogItem(item, locale).description
    : homeCatalogDescription(locale, item.slug, item.description)
  const landing = canonicalLandingFor(item.slug)
  // A single-entry family is canonical at its top-level landing page (for example /email-hosting).
  return localizedMetadata(
    {
      title: name,
      description,
      keywords: [item.name, `${item.name} pricing`, 'KmerHosting'],
      robots: { index: true, follow: true },
    },
    undefined,
    { canonicalPath: landing ? `/${landing.path}` : `/services/${item.slug}` },
  )
}

export default function ServicePage() {
  // The route only prerenders catalog slugs, so the item is always found.
  const item = getCatalogDisplayItem((findLiveCatalogItem(requestParams().slug) ?? findCatalogItem(requestParams().slug))!)
  const locale = requestLocale()
  const landing = canonicalLandingFor(item.slug)
  return <CatalogDetailPage item={localizeCatalogItem(item, locale)} locale={locale} canonicalPath={landing ? `/${landing.path}` : undefined} />
}
