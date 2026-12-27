import { For } from 'solid-js'
import {
  Breadcrumb,
  BreadcrumbItem,
  Button,
  Column,
  Grid,
  InlineNotification,
} from '@/carbon'
import { Application, Checkmark, Code, CurrencyDollar, DataBase, Help, Launch, Partnership, Renew, Security, Tools, VirtualMachine, Wikis } from '@/carbon/icons'
import type { IconComponent } from '@/carbon/icon'
import { WAITLIST_PRODUCTS } from '@/lib/waitlist-i18n'
import type { CatalogItem } from '@/lib/catalog'
import { isCatalogUnavailable } from '@/lib/catalog'
import { getCatalogStatus } from '@/lib/catalog-availability'
import { catalogItemStructuredData } from '@/lib/structured-data'
import { DomainApiTutorial } from '@/components/domain-api-tutorial'
import { DomainBenefits } from '@/components/domain-benefits'
import { CatalogPricing, DomainSearchBox, WaitlistForm } from '@/components/sections/islands'
import { PanelDemoSection } from '@/components/panel-demo-section'
import { PaymentMethodsStrip } from '@/components/payment-methods-strip'
import { homeCopy } from '@/lib/home-i18n'
import { fixedLabels } from '@/lib/fixed-labels'
import { COMMON_MESSAGES, normalizeLocale, type KmerLocale } from '@/lib/locales'
import { VpsPortsSection } from '@/components/vps-ports-section'
import { commitmentsCopy } from '@/lib/commitments-i18n'
import { TrustStandardsStrip } from '@/components/trust-standards-strip'
import { hasServiceTop, ServiceArt, ServiceBenefits } from '@/components/service-top'
import { catalogUiCopy } from '@/lib/catalog-ui-i18n'
import { homeCatalogDescription } from '@/lib/home-catalog-i18n'
import { homeCatalogName } from '@/lib/home-catalog-names-i18n'

// The shared hosting pages have three feature groups (lib/catalog-display.ts), in this order.
const sharedHostingIcons = [Application, Code, Security]

// Pages that show their benefits as icon columns. Same order as `benefits` and `featureGroups` in lib/catalog.ts.
const pageIcons: Record<string, { benefits: IconComponent[]; groups: IconComponent[] }> = {
  'reseller-hosting-directadmin': { benefits: [Partnership, DataBase, Code, Wikis], groups: [Tools, Application] },
  'database-hosting': { benefits: [DataBase, VirtualMachine, Security, Renew], groups: [DataBase, Security] },
}

type CatalogDetailPageProps = {
  item: CatalogItem
  locale?: string
  /** Top-level landing path (for example /reseller-hosting) that is the canonical address of this page. */
  canonicalPath?: string
  /** Display name that replaces the catalog name, used by the top-level landing pages. */
  displayName?: string
}

// The trail follows the address: /services/<slug> pages sit under Services, the top-level
// landing pages (/reseller-hosting, …) sit right under Home.
function breadcrumbStructuredData(item: CatalogItem, canonicalUrl: string, underServices: boolean) {
  const trail = [
    { name: 'KmerHosting', item: 'https://kmerhosting.com/' },
    ...(underServices ? [{ name: 'Services', item: 'https://kmerhosting.com/services' }] : []),
    { name: item.name, item: canonicalUrl },
  ]
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((entry, index) => ({ '@type': 'ListItem', position: index + 1, ...entry })),
  }
}

export function CatalogDetailPage(props: CatalogDetailPageProps) {
  const stripLocale: KmerLocale = normalizeLocale(props.locale ?? 'en') || 'en'
  const copy = catalogUiCopy(props.locale ?? 'en')
  const item = {
    ...props.item,
    name: props.displayName ?? homeCatalogName((props.locale ?? 'en') as Parameters<typeof homeCatalogName>[0], props.item.slug, props.item.name),
    description: homeCatalogDescription((props.locale ?? 'en') as Parameters<typeof homeCatalogDescription>[0], props.item.slug, props.item.description),
  }
  const isDomainPage = props.item.slug === 'domain-registration'
  const canonicalUrl = `https://kmerhosting.com${props.canonicalPath ?? `/services/${item.slug}`}`
  const itemStatus = getCatalogStatus(item)
  const isUnavailable = isCatalogUnavailable(itemStatus)
  const isComingSoon = itemStatus === 'coming-soon'
  const isOutOfStock = itemStatus === 'out-of-stock'
  const featureGroups = item.featureGroups
  const groupIcons = props.item.slug.startsWith('shared-hosting-') && featureGroups.length === 3 ? sharedHostingIcons : pageIcons[props.item.slug]?.groups ?? []
  const benefitIcons = pageIcons[props.item.slug]?.benefits
  const newTop = hasServiceTop(props.item.slug)
  // An entry that is out of stock or coming soon never advertises offers: it is described as a Service.
  const structuredItem = isCatalogUnavailable(item.status) ? { ...item, pricing: undefined } : item
  const structuredData = { '@context': 'https://schema.org', ...catalogItemStructuredData(structuredItem, canonicalUrl) }
  const underServices = !props.canonicalPath
  const breadcrumbData = breadcrumbStructuredData(item, canonicalUrl, underServices)
  const localePrefix = stripLocale === 'en' ? '' : `/${stripLocale}`

  // The parts of the page header, laid out by one of the two tops below.
  const Trail = () => (
    <Breadcrumb noTrailingSlash aria-label={fixedLabels(stripLocale).breadcrumb} class="catalog-detail__breadcrumb page-breadcrumb">
      <BreadcrumbItem href={`${localePrefix}/`}>{COMMON_MESSAGES[stripLocale].home}</BreadcrumbItem>
      {underServices ? <BreadcrumbItem href={`${localePrefix}/services`}>{copy.services}</BreadcrumbItem> : null}
      <BreadcrumbItem isCurrentPage>{item.name}</BreadcrumbItem>
    </Breadcrumb>
  )
  const Title = () => <h1 id="catalog-title" class="catalog-detail__title" itemProp="name">{item.name}</h1>
  const Lead = () => (
    <>
      <p class="catalog-detail__subtitle" itemProp="description">{item.description}</p>
      {isDomainPage ? <DomainSearchBox locale={stripLocale} /> : null}
      {props.item.slug === 'free-vps' ? <p class="legal-policy-page__date">{commitmentsCopy(stripLocale).updated}</p> : null}
      <div class="hero__actions">
        {isComingSoon || isOutOfStock ? (
          <Button href="/support" renderIcon={Help}>{copy.availabilitySupport}</Button>
        ) : item.externalUrl && !isDomainPage ? (
          <Button href={item.externalUrl} target="_blank" rel="noreferrer" renderIcon={Launch}>
            {copy.openServicePortal}
          </Button>
        ) : null}
        {!isUnavailable && !item.externalUrl && item.pricing ? (
          <Button href="#pricing" kind="tertiary" renderIcon={CurrencyDollar}>{copy.viewPricing}</Button>
        ) : null}
      </div>
    </>
  )
  const WhyIntro = () => (
    <>
      <h2 id="benefits-title" class="section__title">{copy.whyChoose}</h2>
      <p class="section__subtitle" itemProp="audience">{item.audience}</p>
    </>
  )

  return (
    <main id="main-content" class="page-main catalog-detail">
      <script type="application/ld+json" innerHTML={JSON.stringify(structuredData)} />
      <script type="application/ld+json" innerHTML={JSON.stringify(breadcrumbData)} />

      <section class="page-hero catalog-detail__hero" aria-labelledby="catalog-title">
        <Grid>
          {newTop ? (
            <Column sm={4} md={8} lg={16} class="service-top">
              <Trail />
              <Title />
              <div class="service-top__text"><Lead /></div>
              <ServiceArt slug={props.item.slug} />
            </Column>
          ) : (
            <>
              <Column sm={4} md={8} lg={12}><Trail /></Column>
              <Column sm={4} md={6} lg={10}><Title /><Lead /></Column>
            </>
          )}
        </Grid>
      </section>

      <PanelDemoSection item={item} locale={props.locale ?? 'en'} />

      {isDomainPage ? (
        <>
          <CatalogPricing item={item} locale={props.locale ?? 'en'} />
          <DomainBenefits item={item} title={copy.whyChoose} />
        </>
      ) : (
        <>
      {/* New top: one flat panel with an icon row. Everything else: plain lists on the shared left edge. */}
      <section class="section catalog-detail__body" aria-labelledby="benefits-title">
        <Grid>
          <Column sm={4} md={8} lg={16}>
            {newTop ? (
              <div class="service-why">
                <WhyIntro />
                <ServiceBenefits slug={props.item.slug} benefits={item.benefits} label={item.name} />
              </div>
            ) : (
              <>
                <WhyIntro />
                {benefitIcons ? (
                  <ul class="about-columns" classList={{ 'about-columns--four': item.benefits.length === 4 }} role="list">
                    <For each={item.benefits}>{(benefit, index) => {
                      const Icon = benefitIcons[index()] ?? Checkmark
                      return <li><Icon size={24} class="support-icon" /><p class="about-columns__lead">{benefit}</p></li>
                    }}</For>
                  </ul>
                ) : (
                  <ul class="catalog-checklist catalog-checklist--benefits" aria-label={item.name}>
                    <For each={item.benefits}>{(benefit) => (
                      <li class="catalog-checklist__item">
                        <Checkmark size={20} aria-hidden="true" class="catalog-checklist__icon" />
                        <span>{benefit}</span>
                      </li>
                    )}</For>
                  </ul>
                )}
              </>
            )}
          </Column>
        </Grid>
      </section>

      <section class="section catalog-features" aria-labelledby="features-title">
        <Grid>
          <Column sm={4} md={8} lg={16}>
            <h2 id="features-title" class="section__title">{copy.whatIncluded}</h2>
            <p class="section__subtitle">{copy.reviewFeatures}</p>
            <div class="catalog-features__groups">
              <For each={featureGroups}>{(group, index) => {
                const Icon = groupIcons[index()]
                return (
                <div class="catalog-features__group" classList={{ 'catalog-features__group--icon': Boolean(Icon) }}>
                  {Icon ? <Icon size={24} class="support-icon" /> : null}
                  <h3 class="catalog-features__group-title">{group.title}</h3>
                  <ul class="catalog-checklist" aria-label={group.title}>
                    <For each={group.items}>{(feature) => (
                      <li class="catalog-checklist__item">
                        <Checkmark size={16} aria-hidden="true" class="catalog-checklist__icon" />
                        <span>{feature}</span>
                      </li>
                    )}</For>
                  </ul>
                </div>
                )
              }}</For>
            </div>
          </Column>
        </Grid>
      </section>

      <CatalogPricing item={item} locale={props.locale ?? 'en'} />
        </>
      )}

      {props.item.slug === 'lxc-vps-hosting' ? <VpsPortsSection locale={stripLocale} /> : null}

      {item.serviceNote ? (
        <section class="section catalog-detail__service-note" aria-label={copy.serviceNote}>
          <Grid>
            <Column sm={4} md={8} lg={12}>
              <InlineNotification kind="info" lowContrast hideCloseButton title={copy.serviceNote} subtitle={item.serviceNote} />
            </Column>
          </Grid>
        </section>
      ) : null}

      {isDomainPage ? <DomainApiTutorial locale={props.locale ?? 'en'} /> : null}

      <section id="get-started" class="cta-section catalog-detail__cta" aria-labelledby="get-started-title">
        <Grid>
          <Column sm={4} md={6} lg={10}>
          <h2 id="get-started-title">{isComingSoon ? `${item.name} ${copy.roadmapTitle}` : isOutOfStock ? `${item.name} ${copy.outOfStockTitle}` : `${copy.readyTitle} ${item.name}?`}</h2>
            <p>{isComingSoon ? copy.roadmapBody : isOutOfStock ? copy.outOfStockBody : copy.serviceBody}</p>
            {isUnavailable && WAITLIST_PRODUCTS.includes(props.item.slug) ? (
              <WaitlistForm product={props.item.slug} locale={stripLocale} />
            ) : null}
            {isComingSoon || isOutOfStock ? (
              <Button href="/support" renderIcon={Help}>{copy.supportOptions}</Button>
            ) : item.externalUrl ? (
              <Button href={item.externalUrl} target="_blank" rel="noreferrer" renderIcon={Launch}>
                {copy.openServicePortal}
              </Button>
            ) : (
              <Button href="/support" renderIcon={Help}>{copy.supportOptions}</Button>
            )}
          </Column>
        </Grid>
      </section>

      <PaymentMethodsStrip copy={homeCopy(stripLocale)} locale={stripLocale} />
      <TrustStandardsStrip copy={homeCopy(stripLocale)} locale={stripLocale} />
    </main>
  )
}
