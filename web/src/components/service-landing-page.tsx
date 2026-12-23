import { For } from 'solid-js'
import { requestLocale } from '@/request'
import { serviceLandingName } from '@/lib/service-landing-i18n'
import type { Metadata } from '@/seo/metadata'
import { localizedMetadata } from '@/lib/seo-metadata'
import { catalogItemStructuredData } from '@/lib/structured-data'
import { type KmerLocale } from '@/lib/locales'
import { Column, Grid, Link, Tag, Tile } from '@/carbon'
import { CatalogDetailPage } from '@/components/catalog-detail-page'
import { findLiveCatalogItem } from '@/lib/live-catalog'
import { getCatalogDisplayItem } from '@/lib/catalog-display'
import { getCatalogStatus } from '@/lib/catalog-availability'
import { homeCatalogDescription } from '@/lib/home-catalog-i18n'
import { localizeCatalogItem } from '@/lib/catalog-i18n'
import { homeCatalogName } from '@/lib/home-catalog-names-i18n'
import { findServiceLanding } from '@/lib/service-landing'
import { HomeCtaSection } from '@/components/sections/home-cta-section'
import { homeExtraCopy } from '@/lib/home-extra-i18n'

const siteUrl = 'https://kmerhosting.com'

function localizedPath(pathname: string, locale: KmerLocale) {
  return locale === 'en' ? pathname : `/${locale}${pathname}`
}

function landingItems(slugs: readonly string[]) {
  const found = slugs.map((slug) => findLiveCatalogItem(slug))
  return found.flatMap((catalogItem) => (catalogItem ? [getCatalogDisplayItem(catalogItem)] : []))
}

// The page title is exactly the service name, so search results show "VPS Hosting".
export function serviceLandingMetadata(path: string): Metadata {
  const landing = findServiceLanding(path)
  if (!landing) return {}
  const locale = requestLocale()
  const [first] = landingItems(landing.slugs)
  const description = first ? homeCatalogDescription(locale, first.slug, first.description) : ''
  const name = serviceLandingName(locale, landing)
  return localizedMetadata(
    {
      title: name,
      description,
      keywords: [landing.name, `${landing.name} pricing`, 'KmerHosting'],
      robots: { index: true, follow: true },
    },
    undefined,
    { canonicalPath: `/${landing.path}` },
  )
}

export function ServiceLandingPage(props: { path: string }) {
  // Only registered landing paths are rendered (routes.ts), so the landing always exists.
  const landing = findServiceLanding(props.path)!
  const locale = requestLocale()
  const items = landingItems(landing.slugs)
  const first = items[0]
  if (!first) return null
  const name = serviceLandingName(locale, landing)

  if (items.length === 1) {
    return <CatalogDetailPage item={localizeCatalogItem(first, locale)} locale={locale} canonicalPath={`/${landing.path}`} displayName={name} />
  }

  const description = homeCatalogDescription(locale, first.slug, first.description)
  const breadcrumbData = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'KmerHosting', item: `${siteUrl}${localizedPath('/', locale)}` },
      { '@type': 'ListItem', position: 2, name, item: `${siteUrl}${localizedPath(`/${landing.path}`, locale)}` },
    ],
  }
  const listData = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    url: `${siteUrl}${localizedPath(`/${landing.path}`, locale)}`,
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: catalogItemStructuredData(
        item,
        `${siteUrl}/services/${item.slug}`,
        homeCatalogName(locale, item.slug, item.name),
        homeCatalogDescription(locale, item.slug, item.description),
      ),
    })),
  }
  return (
    <main id="main-content" class="page-main">
      <script type="application/ld+json" innerHTML={JSON.stringify(breadcrumbData)} />
      <script type="application/ld+json" innerHTML={JSON.stringify(listData)} />
      <section class="page-hero catalog-detail__hero" aria-labelledby="service-landing-title">
        <Grid>
          <Column sm={4} md={6} lg={10}>
            <h1 id="service-landing-title" class="catalog-detail__title">{name}</h1>
            <p class="catalog-detail__subtitle">{description}</p>
          </Column>
        </Grid>
      </section>
      <section class="section services-index" aria-label={name}>
        <Grid>
          <Column sm={4} md={8} lg={16}>
            <div class="services-index__grid">
              <For each={items}>{(item) => {
                const status = getCatalogStatus(item)
                return (
                  <Link href={localizedPath(`/services/${item.slug}`, locale)} class="services-index__link">
                    <Tile class="services-index__tile">
                      <div>
                        <h2>{homeCatalogName(locale, item.slug, item.name)}</h2>
                        <p>{homeCatalogDescription(locale, item.slug, item.shortDescription)}</p>
                      </div>
                      {status === 'coming-soon' || status === 'out-of-stock' ? <Tag class="kh-dot" type={status === 'out-of-stock' ? 'red' : 'blue'}>{status === 'coming-soon' ? 'Coming soon' : 'Out of stock'}</Tag> : null}
                    </Tile>
                  </Link>
                )
              }}</For>
            </div>
          </Column>
        </Grid>
      </section>
      <HomeCtaSection copy={homeExtraCopy(locale)} locale={locale} />
    </main>
  )
}
