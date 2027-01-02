import { For, Show } from 'solid-js'
import { requestLocale } from '@/request'
import { serviceLandingName } from '@/lib/service-landing-i18n'
import type { Metadata } from '@/seo/metadata'
import { MigrateNoteSection } from '@/components/migrate-note'
import { localizedMetadata } from '@/lib/seo-metadata'
import { catalogItemStructuredData } from '@/lib/structured-data'
import { fixedLabels } from '@/lib/fixed-labels'
import { COMMON_MESSAGES, type KmerLocale } from '@/lib/locales'
import { liveFrom, lowestPrice } from '@/lib/starting-price'
import { compareCopy } from '@/lib/trust-pages-i18n'
import { Breadcrumb, BreadcrumbItem, Column, Grid } from '@/carbon'
import { ArrowRight, Checkmark, VirtualMachine } from '@/carbon/icons'
import { ScreenShot, type ScreenName } from '@/components/screen-shot'
import { detailContent, detailCopy, detailLabels, landingLeads, type DetailValue } from '@/lib/detail-content'
import { registrationLabel } from '@/lib/cadence'
import { CatalogDetailPage } from '@/components/catalog-detail-page'
import { GuideLinks } from '@/components/guide-links'
import { findLiveCatalogItem } from '@/lib/live-catalog'
import { getCatalogDisplayItem } from '@/lib/catalog-display'
import { getCatalogStatus } from '@/lib/catalog-availability'
import { homeCatalogDescription } from '@/lib/home-catalog-i18n'
import { localizeCatalogItem } from '@/lib/catalog-i18n'
import { homeCatalogName } from '@/lib/home-catalog-names-i18n'
import { findServiceLanding } from '@/lib/service-landing'
import { freeDomainOffer } from '@/lib/free-domain-i18n'
import { homeCopy } from '@/lib/home-i18n'
import { HomeCtaSection } from '@/components/sections/home-cta-section'
import { homeExtraCopy } from '@/lib/home-extra-i18n'

/** The terminal shows a VPS better than its settings page, next to the other cards. */
const cardScreens: Partial<Record<string, ScreenName>> = { 'lxc-vps-hosting': 'term' }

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
  const offer = first ? freeDomainOffer(first.slug, locale) : null
  return localizedMetadata(
    {
      title: name,
      description: offer ? `${description} ${offer}.` : description,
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

  const { from } = compareCopy(locale)
  const words = detailCopy(locale)
  // "5 to 30 websites", or the parts separated by commas.
  const point = (parts: readonly DetailValue[]) => parts.map(words.value).join(typeof parts[0] !== 'string' && typeof parts[1] === 'string' ? ' ' : ', ')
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
    <main id="main-content" class="page-main service-landing detail-page">
      <script type="application/ld+json" innerHTML={JSON.stringify(breadcrumbData)} />
      <script type="application/ld+json" innerHTML={JSON.stringify(listData)} />
      <section data-kh-zone="service-landing.hero" class="page-hero catalog-detail__hero" aria-labelledby="service-landing-title">
        <Grid>
          <Column sm={4} md={8} lg={12}>
            <Breadcrumb noTrailingSlash aria-label={fixedLabels(locale).breadcrumb} class="catalog-detail__breadcrumb page-breadcrumb">
              <BreadcrumbItem href={localizedPath('/', locale)}>{COMMON_MESSAGES[locale].home}</BreadcrumbItem>
              <BreadcrumbItem isCurrentPage>{name}</BreadcrumbItem>
            </Breadcrumb>
            <h1 id="service-landing-title" class="catalog-detail__title">{name}</h1>
            <p class="catalog-detail__subtitle">{words.text(landingLeads[landing.path] ?? '')}</p>
            <Show when={freeDomainOffer(first.slug, locale)}>{(offer) => <p class="free-domain"><Checkmark size={16} aria-hidden="true" />{offer()}</p>}</Show>
          </Column>
        </Grid>
      </section>
      <section data-kh-zone="service-landing.cards" class="section service-cards" aria-label={name}>
        <Grid>
          <Column sm={4} md={8} lg={16}>
            <ul class="service-cards__list" role="list">
              <For each={items}>{(item) => {
                const content = detailContent[item.slug]
                const status = getCatalogStatus(item)
                const unavailable = status === 'coming-soon' || status === 'out-of-stock'
                const price = unavailable ? null : lowestPrice(item)
                const label = homeCatalogName(locale, item.slug, item.name)
                const shot = cardScreens[item.slug] ?? content.shot
                return (
                  <li>
                    <a class="service-cards__card" href={localizedPath(`/services/${item.slug}`, locale)}>
                      <span class="service-cards__screen">
                        {shot ? <ScreenShot name={shot} alt={words.text(detailLabels.screen).replace('{name}', label)} /> : <span class="service-cards__icon"><VirtualMachine size={48} aria-hidden="true" /></span>}
                      </span>
                      <div class="service-cards__text">
                        <h2>{label}</h2>
                        <p>{words.text(content.lead)}</p>
                        <ul class="catalog-checklist">
                          <For each={content.points}>{(parts) => (
                            <li class="catalog-checklist__item"><Checkmark size={16} aria-hidden="true" class="catalog-checklist__icon" /><span>{point(parts)}</span></li>
                          )}</For>
                        </ul>
                        <div class="service-cards__foot">
                          {unavailable ? (
                            <p class="detail-state" classList={{ 'detail-state--out': status === 'out-of-stock' }}>{status === 'coming-soon' ? homeCopy(locale).comingSoon : homeCopy(locale).outOfStock}</p>
                          ) : price !== null ? (
                            <p class="detail-from">{from} <strong {...liveFrom(item, price)}>{`$${price.toFixed(2)}`}</strong>{registrationLabel('/month', locale)}</p>
                          ) : (
                            <p class="detail-from"><strong>$0</strong> {words.text('Free indefinitely')}</p>
                          )}
                          <ArrowRight size={20} aria-hidden="true" class="service-cards__go" />
                        </div>
                      </div>
                    </a>
                  </li>
                )
              }}</For>
            </ul>
          </Column>
        </Grid>
      </section>
      <GuideLinks page={`/${landing.path}`} locale={locale} />
      {props.path === '/shared-hosting' ? <MigrateNoteSection locale={locale} /> : null}
      <HomeCtaSection copy={homeExtraCopy(locale)} locale={locale} />
    </main>
  )
}
