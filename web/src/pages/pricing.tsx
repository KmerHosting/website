import type { Metadata } from '@/seo/metadata'
import { localizedMetadata, requestLocale } from '@/lib/seo-metadata'
import { Column, Grid, InlineNotification } from '@/carbon'
import { PaymentMethodsStrip } from '@/components/payment-methods-strip'
import { PricingCatalogSection } from '@/components/sections/pricing-catalog'
import { TrustStandardsStrip } from '@/components/trust-standards-strip'
import { pricingCopy } from '@/lib/pricing-i18n'
import { homeCopy } from '@/lib/home-i18n'
import { siteShellCopy } from '@/lib/site-i18n'
import { HomeCtaSection } from '@/components/sections/home-cta-section'
import { homeExtraCopy } from '@/lib/home-extra-i18n'
import { liveServices } from '@/lib/live-catalog'
import { orderablePlans } from '@/lib/structured-data'
import { canonicalLandingFor } from '@/lib/service-landing'
import { ManualDownloadButton } from '@/components/sections/islands'

export function meta(): Metadata {
  const locale = requestLocale()
  return localizedMetadata({
    title: siteShellCopy(locale).pricing,
    description: pricingCopy(locale).fullSubtitle,
    robots: { index: true, follow: true },
  })
}

export default function PricingPage() {
  const locale = requestLocale()
  const shell = siteShellCopy(locale)
  const prefix = locale === 'en' ? '' : `/${locale}`
  const services = liveServices()
  const offers = services.flatMap((item) => {
    const landing = canonicalLandingFor(item.slug)
    const pageUrl = `https://kmerhosting.com${prefix}${landing ? `/${landing.path}` : `/services/${item.slug}`}`
    return orderablePlans(item)
      .filter(({ plan }) => Number(plan.priceValue) > 0)
      .map(({ plan }) => ({
        '@type': 'Offer',
        name: `${item.name} - ${plan.name}`,
        price: Number(plan.priceValue).toFixed(2),
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock',
        url: pageUrl,
      }))
  })
  const pricingData = {
    '@context': 'https://schema.org',
    '@type': 'OfferCatalog',
    name: `${shell.pricing}`,
    provider: { '@id': 'https://kmerhosting.com/#organization' },
    url: `https://kmerhosting.com${prefix}/pricing`,
    itemListElement: offers,
  }
  const breadcrumbData = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'KmerHosting', item: `https://kmerhosting.com${prefix || '/'}` },
      { '@type': 'ListItem', position: 2, name: shell.pricing, item: `https://kmerhosting.com${prefix}/pricing` },
    ],
  }
  return (
    <main id="main-content" class="page-main">
      <script type="application/ld+json" innerHTML={JSON.stringify(pricingData)} />
      <script type="application/ld+json" innerHTML={JSON.stringify(breadcrumbData)} />
      <section data-kh-zone="pricing-page.hero" class="page-hero catalog-detail__hero" aria-labelledby="pricing-page-title">
        <Grid>
          <Column sm={4} md={6} lg={10}>
            <h1 id="pricing-page-title" class="catalog-detail__title">{shell.pricing}</h1>
            <div class="hero__actions">
              <ManualDownloadButton manual="pricing" locale={locale} />
            </div>
          </Column>
        </Grid>
      </section>
      <PricingCatalogSection locale={locale} />
      <section data-kh-zone="pricing-billing" class="pricing-billing-note" aria-label={shell.billingInfoTitle}>
        <Grid>
          <Column sm={4} md={8} lg={10}>
            <InlineNotification
              kind="info"
              lowContrast
              hideCloseButton
              title={shell.billingInfoTitle}
              subtitle={shell.currencyNoteCM}
            />
          </Column>
        </Grid>
      </section>
      <PaymentMethodsStrip copy={homeCopy(locale)} locale={locale} />
      <TrustStandardsStrip copy={homeCopy(locale)} locale={locale} />
      <HomeCtaSection copy={homeExtraCopy(locale)} locale={locale} />
    </main>
  )
}
