import type { Metadata } from '@/seo/metadata'
import { servicePath } from '@/lib/service-landing'
import { localizedMetadata, requestLocale } from '@/lib/seo-metadata'
import type { KmerLocale } from '@/lib/locales'
import { Column, Grid, Link, Tag, Tile } from '@/carbon'
import { liveServices } from '@/lib/live-catalog'
import { getCatalogDisplayItem } from '@/lib/catalog-display'
import { getCatalogStatus } from '@/lib/catalog-availability'
import { homeCopy } from '@/lib/home-i18n'
import { homeCatalogDescription } from '@/lib/home-catalog-i18n'
import { homeCatalogName } from '@/lib/home-catalog-names-i18n'
import { HomeCtaSection } from '@/components/sections/home-cta-section'
import { homeExtraCopy } from '@/lib/home-extra-i18n'
import { siteShellCopy } from '@/lib/site-i18n'

// Titled by the product label, not by "Services", so Google does not offer a bare "Services" sitelink.
export function meta(): Metadata {
  const locale = requestLocale()
  return localizedMetadata({
    title: siteShellCopy(locale).products,
    description: locale === 'en' ? 'All KmerHosting services: Shared Hosting with cPanel or DirectAdmin, Reseller Hosting, VPS Hosting (LXC), Database Hosting, domain registration and Email Hosting, with prices in USD.' : homeCopy(locale).servicesSubtitle,
    robots: { index: true, follow: true },
  })
}

function localizedHref(pathname: string, locale: KmerLocale) {
  return locale === 'en' ? pathname : `/${locale}${pathname}`
}

export default function ServicesPage() {
  const locale = requestLocale()
  const copy = homeCopy(locale)

  return (
    <main id="main-content" class="page-main">
      <section data-kh-zone="services-index.hero" class="page-hero catalog-detail__hero" aria-labelledby="services-index-title">
        <Grid>
          <Column sm={4} md={6} lg={10}>
            <h1 id="services-index-title" class="catalog-detail__title">{copy.services}</h1>
            <p class="catalog-detail__subtitle">{copy.servicesSubtitle}</p>
          </Column>
        </Grid>
      </section>

      <section data-kh-zone="services-index-list" class="section services-index" aria-labelledby="services-index-list-title">
        <Grid>
          <Column sm={4} md={8} lg={16}>
            <h2 id="services-index-list-title" class="section__title">{copy.servicesTitle}</h2>
            <div class="services-index__grid">
              {(liveServices()).map((catalogItem) => {
                const item = getCatalogDisplayItem(catalogItem)
                const status = getCatalogStatus(item)
                const statusText = status === 'coming-soon' ? copy.comingSoon : status === 'out-of-stock' ? copy.outOfStock : null

                return (
                  <Link href={localizedHref(servicePath(item.slug), locale)} class="services-index__link">
                    <Tile class="services-index__tile">
                      <div>
                        <h3>{homeCatalogName(locale, item.slug, item.name)}</h3>
                        <p>{homeCatalogDescription(locale, item.slug, item.shortDescription)}</p>
                      </div>
                      {statusText ? <Tag class="kh-dot" type={status === 'out-of-stock' ? 'red' : 'blue'}>{statusText}</Tag> : null}
                    </Tile>
                  </Link>
                )
              })}
            </div>
          </Column>
        </Grid>
      </section>
      <HomeCtaSection copy={homeExtraCopy(locale)} locale={locale} />
    </main>
  )
}
