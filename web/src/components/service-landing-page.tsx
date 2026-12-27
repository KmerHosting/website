import { For } from 'solid-js'
import { requestLocale } from '@/request'
import { serviceLandingName } from '@/lib/service-landing-i18n'
import type { Metadata } from '@/seo/metadata'
import { localizedMetadata } from '@/lib/seo-metadata'
import { catalogItemStructuredData } from '@/lib/structured-data'
import { fixedLabels } from '@/lib/fixed-labels'
import { COMMON_MESSAGES, type KmerLocale } from '@/lib/locales'
import { liveFrom, lowestPrice } from '@/lib/starting-price'
import { compareCopy } from '@/lib/trust-pages-i18n'
import { Breadcrumb, BreadcrumbItem, ClickableTile, Column, Grid, Tag } from '@/carbon'
import { Application, Launch, VirtualMachine } from '@/carbon/icons'
import { CatalogDetailPage } from '@/components/catalog-detail-page'
import { findLiveCatalogItem } from '@/lib/live-catalog'
import { getCatalogDisplayItem } from '@/lib/catalog-display'
import { getCatalogStatus } from '@/lib/catalog-availability'
import { homeCatalogDescription } from '@/lib/home-catalog-i18n'
import { localizeCatalogItem } from '@/lib/catalog-i18n'
import { homeCatalogName } from '@/lib/home-catalog-names-i18n'
import { findServiceLanding } from '@/lib/service-landing'
import { homeCopy } from '@/lib/home-i18n'
import { HomeCtaSection } from '@/components/sections/home-cta-section'
import { homeExtraCopy } from '@/lib/home-extra-i18n'

// Services with a well-known logo show it; the others get an icon.
const logos: Record<string, string> = {
  'shared-hosting-directadmin': '/platform-logos/directadmin.svg',
  'shared-hosting-cpanel': '/platform-logos/cpanel.svg',
  'php-hosting': '/service-logos/php.svg',
  'wordpress-hosting': '/service-logos/wordpress.svg',
  'nodejs-hosting': '/service-logos/nodejs.svg',
  'python-hosting': '/service-logos/python.svg',
  'laravel-hosting': '/service-logos/laravel.svg',
}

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

  const words = compareCopy(locale)
  const FallbackIcon = landing.path === 'vps-hosting' ? VirtualMachine : Application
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
    <main id="main-content" class="page-main service-landing">
      <script type="application/ld+json" innerHTML={JSON.stringify(breadcrumbData)} />
      <script type="application/ld+json" innerHTML={JSON.stringify(listData)} />
      <section class="page-hero catalog-detail__hero" aria-labelledby="service-landing-title">
        <Grid>
          <Column sm={4} md={8} lg={12}>
            <Breadcrumb noTrailingSlash aria-label={fixedLabels(locale).breadcrumb} class="catalog-detail__breadcrumb page-breadcrumb">
              <BreadcrumbItem href={localizedPath('/', locale)}>{COMMON_MESSAGES[locale].home}</BreadcrumbItem>
              <BreadcrumbItem isCurrentPage>{name}</BreadcrumbItem>
            </Breadcrumb>
            <h1 id="service-landing-title" class="catalog-detail__title">{name}</h1>
            <p class="catalog-detail__subtitle">{description}</p>
          </Column>
        </Grid>
      </section>
      <section class="section" aria-label={name}>
        <Grid>
          <Column sm={4} md={8} lg={16}>
            <ul class="support-grid landing-grid" classList={{ 'landing-grid--three': items.length === 3 }} role="list">
              <For each={items}>{(item) => {
                const status = getCatalogStatus(item)
                const unavailable = status === 'coming-soon' || status === 'out-of-stock'
                const price = unavailable ? null : lowestPrice(item)
                return (
                  <li class="support-channel">
                    <ClickableTile href={localizedPath(`/services/${item.slug}`, locale)} class="support-channel__link">
                      <span class="support-channel__head">
                        {logos[item.slug]
                          ? <img class={`landing-grid__logo support-icon${item.slug === 'wordpress-hosting' ? ' landing-grid__logo--dark' : ''}`} src={logos[item.slug]} alt="" width="28" height="28" />
                          : <FallbackIcon size={24} class="support-icon" />}
                        <Launch size={16} class="support-channel__go" />
                      </span>
                      <h2>{homeCatalogName(locale, item.slug, item.name)}</h2>
                      <p>{homeCatalogDescription(locale, item.slug, item.shortDescription)}</p>
                      {price !== null ? (
                        <p class="landing-grid__price">{words.from} <strong {...liveFrom(item, price)}>{`$${price.toFixed(2)}`}</strong>{words.perMonth}</p>
                      ) : null}
                      {unavailable ? <Tag class="kh-dot" type={status === 'out-of-stock' ? 'red' : 'blue'}>{status === 'coming-soon' ? homeCopy(locale).comingSoon : homeCopy(locale).outOfStock}</Tag> : null}
                    </ClickableTile>
                  </li>
                )
              }}</For>
            </ul>
          </Column>
        </Grid>
      </section>
      <HomeCtaSection copy={homeExtraCopy(locale)} locale={locale} />
    </main>
  )
}
