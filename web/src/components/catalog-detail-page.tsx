import { For, type JSX } from 'solid-js'
import { Breadcrumb, BreadcrumbItem, Button, Column, Grid, Link } from '@/carbon'
import { Application, Checkmark, ChevronDown, CurrencyDollar, DataBase, Email, Help, Launch, Locked, Migrate, Renew, Security, Terminal, Upgrade, VirtualMachine, Wikis } from '@/carbon/icons'
import type { IconComponent } from '@/carbon/icon'
import { WAITLIST_PRODUCTS, waitlistCopy } from '@/lib/waitlist-i18n'
import { findCatalogItem, isCatalogUnavailable, type CatalogItem } from '@/lib/catalog'
import { findLiveCatalogItem } from '@/lib/live-catalog'
import { getCatalogDisplayItem } from '@/lib/catalog-display'
import { getCatalogStatus } from '@/lib/catalog-availability'
import { catalogItemStructuredData } from '@/lib/structured-data'
import { docsHref } from '@/components/localized-href'
import { MigrateNoteSection } from '@/components/migrate-note'
import { DomainApiTutorial } from '@/components/domain-api-tutorial'
import { CatalogPricing, DomainSearchBox, WaitlistForm } from '@/components/sections/islands'
import { PanelDemoSection } from '@/components/panel-demo-section'
import { PaymentMethodsStrip } from '@/components/payment-methods-strip'
import { ScreenShot } from '@/components/screen-shot'
import { homeCopy } from '@/lib/home-i18n'
import { fixedLabels } from '@/lib/fixed-labels'
import { COMMON_MESSAGES, normalizeLocale, type KmerLocale } from '@/lib/locales'
import { commitmentsCopy } from '@/lib/commitments-i18n'
import { TrustStandardsStrip } from '@/components/trust-standards-strip'
import { catalogUiCopy } from '@/lib/catalog-ui-i18n'
import { homeCatalogDescription } from '@/lib/home-catalog-i18n'
import { homeCatalogName } from '@/lib/home-catalog-names-i18n'
import { compareCopy } from '@/lib/trust-pages-i18n'
import { detailContent, detailCopy, detailLabels, tour, type DetailIcon, type DetailReason } from '@/lib/detail-content'
import { orderLink } from '@/lib/order-links'
import { HostingNotes } from '@/components/hosting-notes'
import { GuideLinks } from '@/components/guide-links'
import { hasPriceNote, PriceNote } from '@/components/price-note'
import { hasPlanTable, planTables } from '@/lib/plan-table'
import { freeDomainOffer } from '@/lib/free-domain-i18n'
import { liveFrom, lowestPrice } from '@/lib/starting-price'
import { registrationLabel } from '@/lib/cadence'
import { getVisiblePricingNote } from '@/lib/pricing'

const reasonIcons: Record<DetailIcon, IconComponent> = {
  cost: CurrencyDollar, data: DataBase, dedicated: VirtualMachine, domain: Wikis, isolated: Locked, mail: Email, move: Migrate,
  overview: Application, renew: Renew, root: Terminal, secure: Security, upgrade: Upgrade, webmail: Wikis,
}

/** The icon of a reason, or the logos of what it names. */
function ReasonMark(props: { mark: DetailReason['mark'] }) {
  if (typeof props.mark === 'string') {
    const Icon = reasonIcons[props.mark]
    return <div class="detail-mark" aria-hidden="true"><Icon size={24} /></div>
  }
  return (
    <div class="detail-mark" aria-hidden="true">
      <For each={props.mark}>{(src) => <img src={src} alt="" width="28" height="28" loading="lazy" decoding="async" class={src.includes('wordpress') ? 'detail-mark__dark' : undefined} />}</For>
    </div>
  )
}

/** A closed panel. Native, so its text is in the page and it opens without any script. */
function Disclosure(props: { id?: string; title: string; children: JSX.Element }) {
  return (
    <details class="detail-more" id={props.id}>
      <summary data-kh-track="details.toggle"><h3>{props.title}</h3><ChevronDown size={20} aria-hidden="true" /></summary>
      <div class="detail-more__body">{props.children}</div>
    </details>
  )
}

function CheckList(props: { items: string[]; label: string }) {
  return (
    <ul class="catalog-checklist" aria-label={props.label}>
      <For each={props.items}>{(item) => (
        <li class="catalog-checklist__item">
          <Checkmark size={16} aria-hidden="true" class="catalog-checklist__icon" />
          <span>{item}</span>
        </li>
      )}</For>
    </ul>
  )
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
  const content = detailContent[props.item.slug]
  const offer = freeDomainOffer(props.item.slug, normalizeLocale(props.locale ?? 'en') || 'en')
  const words = detailCopy(stripLocale)
  // The columns of the plan table are read from the English features, at the same positions.
  const catalogItem = findLiveCatalogItem(props.item.slug) ?? findCatalogItem(props.item.slug)
  const tables = planTables(catalogItem ? getCatalogDisplayItem(catalogItem) : undefined, content.columns ?? [], words.text, words.heading, (key) => key === 'unlimited' ? words.unlimited : words.text(detailLabels[key]))
  const showPlans = !isUnavailable && Boolean(item.pricing) && hasPlanTable(item)
  const price = isUnavailable || isDomainPage ? null : lowestPrice(item)
  const free = !isUnavailable && !price && Boolean(item.pricing) && !isDomainPage
  const ports = commitmentsCopy(stripLocale).ports
  const notes = [...new Set((item.pricing ?? []).map((group) => getVisiblePricingNote(group)).filter(Boolean))]
  // A service with one plan and no plan table (Free Hosting) opens its order form directly.
  const single = item.pricing?.length === 1 && item.pricing[0].plans.length === 1 && !showPlans ? item.pricing[0] : undefined
  const portalUrl = (single && orderLink(item.slug, single, single.plans[0])?.href) ?? item.externalUrl
  const screenAlt = (name: string) => words.text(detailLabels.screen).replace('{name}', name)
  // An entry that is out of stock or coming soon never advertises offers: it is described as a Service.
  const structuredItem = isCatalogUnavailable(item.status) ? { ...item, pricing: undefined } : item
  const structuredData = { '@context': 'https://schema.org', ...catalogItemStructuredData(structuredItem, canonicalUrl) }
  const underServices = !props.canonicalPath
  const breadcrumbData = breadcrumbStructuredData(item, canonicalUrl, underServices)
  const localePrefix = stripLocale === 'en' ? '' : `/${stripLocale}`

  return (
    <main id="main-content" class="page-main catalog-detail detail-page">
      <script type="application/ld+json" innerHTML={JSON.stringify(structuredData)} />
      <script type="application/ld+json" innerHTML={JSON.stringify(breadcrumbData)} />

      <section data-kh-zone="catalog.hero" class="page-hero catalog-detail__hero" aria-labelledby="catalog-title">
        <Grid>
          <Column sm={4} md={8} lg={16}>
            <div class="detail-hero" classList={{ 'detail-hero--plain': !content.shot }}>
              <div>
                <Breadcrumb noTrailingSlash aria-label={fixedLabels(stripLocale).breadcrumb} class="catalog-detail__breadcrumb page-breadcrumb">
                  <BreadcrumbItem href={`${localePrefix}/`}>{COMMON_MESSAGES[stripLocale].home}</BreadcrumbItem>
                  {underServices ? <BreadcrumbItem href={`${localePrefix}/services`}>{copy.services}</BreadcrumbItem> : null}
                  <BreadcrumbItem isCurrentPage>{item.name}</BreadcrumbItem>
                </Breadcrumb>
                <h1 id="catalog-title" class="catalog-detail__title" itemProp="name">{item.name}</h1>
                <p class="catalog-detail__subtitle">{words.text(content.lead)}</p>
                {offer ? <p class="free-domain"><Checkmark size={16} aria-hidden="true" />{offer}</p> : null}
                {isUnavailable ? (
                  <p class="detail-state" classList={{ 'detail-state--out': isOutOfStock }}>{isOutOfStock ? fixedLabels(stripLocale).outOfStock : fixedLabels(stripLocale).comingSoon}</p>
                ) : price ? (
                  <p class="detail-from">{compareCopy(stripLocale).from} <strong {...liveFrom(item, price)}>{`$${price.toFixed(2)}`}</strong>{registrationLabel('/month', stripLocale)}</p>
                ) : free ? (
                  <p class="detail-from"><strong>$0</strong> {words.text('Free indefinitely')}</p>
                ) : null}
                {isDomainPage ? <div class="detail-search"><DomainSearchBox locale={stripLocale} /></div> : (
                  <div class="hero__actions">
                    {isUnavailable ? (
                      WAITLIST_PRODUCTS.includes(props.item.slug)
                        ? <Button href="#get-started">{waitlistCopy(stripLocale).title}</Button>
                        : <Button href="/support" renderIcon={Help}>{copy.availabilitySupport}</Button>
                    ) : portalUrl ? (
                      <Button href={portalUrl} target="_blank" rel="noreferrer" renderIcon={Launch}>{copy.openServicePortal}</Button>
                    ) : null}
                    {showPlans ? <Button href="#pricing" kind="tertiary">{copy.viewPricing}</Button> : null}
                  </div>
                )}
                {!isUnavailable && hasPriceNote(props.item.slug) ? <PriceNote item={catalogItem ? getCatalogDisplayItem(catalogItem) : item} locale={stripLocale} /> : null}
              </div>
              {content.shot ? <div class="screen-stage"><ScreenShot name={content.shot} alt={screenAlt(item.name)} first /></div> : null}
            </div>
            {content.facts ? (
              <dl class="detail-facts">
                <For each={content.facts}>{([value, label]) => <div><dt>{words.text(label)}</dt><dd>{words.value(value)}</dd></div>}</For>
              </dl>
            ) : null}
          </Column>
        </Grid>
      </section>

      <section data-kh-zone="benefits" class="section" aria-labelledby="benefits-title">
        <Grid>
          <Column sm={4} md={8} lg={16}>
            <h2 id="benefits-title" class="section__title">{copy.whyChoose}</h2>
            <p class="section__subtitle" itemProp="audience">{item.audience}</p>
            <ul class="detail-reasons" role="list">
              <For each={content.reasons}>{(reason) => (
                <li>
                  <ReasonMark mark={reason.mark} />
                  <h3>{words.text(reason.title)}</h3>
                  <p>{words.text(reason.text)}</p>
                </li>
              )}</For>
            </ul>
          </Column>
        </Grid>
      </section>

      {props.item.slug === 'lxc-vps-hosting' ? (
        <section data-kh-zone="terminal" class="section" aria-labelledby="terminal-title">
          <Grid>
            <Column sm={4} md={8} lg={16}>
              <div class="detail-split">
                <div>
                  <h2 id="terminal-title" class="section__title">{words.text(tour.tiles[0].title)}</h2>
                  <p class="section__subtitle">{words.text(detailLabels.terminalText)}</p>
                </div>
                <div class="screen-terminal"><ScreenShot name="termfull" alt={screenAlt(words.text(tour.tiles[0].title))} /></div>
              </div>
            </Column>
          </Grid>
        </section>
      ) : null}

      {showPlans ? <CatalogPricing item={item} tables={tables} locale={stripLocale} /> : null}

      <PanelDemoSection item={item} locale={stripLocale} />

      <section data-kh-zone="features" class="section" aria-labelledby="features-title">
        <Grid>
          <Column sm={4} md={8} lg={16}>
            <div class="detail-split">
              <div>
                <h2 id="features-title" class="section__title">{copy.whatIncluded}</h2>
                <p class="section__subtitle" itemProp="description">{item.description}</p>
                <HostingNotes slug={props.item.slug} locale={stripLocale} />
                {props.item.slug === 'free-vps' ? <p class="legal-policy-page__date">{commitmentsCopy(stripLocale).updated}</p> : null}
              </div>
              <div>
                <For each={item.featureGroups}>{(group) => (
                  <Disclosure title={group.title}><CheckList items={group.items} label={group.title} /></Disclosure>
                )}</For>
                {!showPlans && !isUnavailable ? (
                  <For each={item.pricing}>{(group) => (
                    <Disclosure title={group.title}><CheckList items={group.plans.flatMap((plan) => plan.features)} label={group.title} /></Disclosure>
                  )}</For>
                ) : null}
                {props.item.slug === 'lxc-vps-hosting' ? (
                  <Disclosure id="ports" title={ports.title}>
                    <p>{ports.intro}</p>
                    <p><Link href={docsHref('/docs/services/vps-network', stripLocale)}>{ports.docs}</Link></p>
                  </Disclosure>
                ) : null}
                {showPlans && tables.some((table) => table.long) ? (
                  <Disclosure title={words.text(detailLabels.more)}>
                    <For each={item.pricing}>{(group, index) => (
                      <For each={tables[index()]?.long ? group.plans : []}>{(plan, position) => (
                        <p><strong>{plan.name}</strong>: {tables[index()].rest[position()].map((feature) => plan.features[feature]).join(', ')}</p>
                      )}</For>
                    )}</For>
                  </Disclosure>
                ) : null}
                {!isUnavailable && notes.length ? (
                  <Disclosure title={words.text(detailLabels.billing)}>
                    <For each={notes}>{(note) => <p>{note}</p>}</For>
                    <For each={item.pricing?.flatMap((group) => (group.noteLink ? [group.noteLink] : []))}>{(link) => <p><Link href={link.href} target="_blank" rel="noreferrer">{link.label}</Link></p>}</For>
                  </Disclosure>
                ) : null}
                {item.serviceNote ? <Disclosure title={copy.serviceNote}><p>{item.serviceNote}</p></Disclosure> : null}
              </div>
            </div>
          </Column>
        </Grid>
      </section>

      <GuideLinks page={props.item.slug} locale={stripLocale} />

      {isDomainPage ? <DomainApiTutorial locale={stripLocale} /> : null}

      {/^(shared-hosting|php-hosting|wordpress-hosting)/.test(props.item.slug) ? <MigrateNoteSection locale={stripLocale} /> : null}
      {props.item.slug === 'free-vps' ? <MigrateNoteSection locale={stripLocale} freeVps /> : null}

      <section data-kh-zone="get-started" id="get-started" class="cta-section catalog-detail__cta" aria-labelledby="get-started-title">
        <Grid>
          <Column sm={4} md={6} lg={10}>
            <h2 id="get-started-title">{isComingSoon ? `${item.name} ${copy.roadmapTitle}` : isOutOfStock ? `${item.name} ${copy.outOfStockTitle}` : copy.readyTitle.replace('{service}', item.name)}</h2>
            <p>{isComingSoon ? copy.roadmapBody : isOutOfStock ? copy.outOfStockBody : copy.serviceBody}</p>
            {isUnavailable && WAITLIST_PRODUCTS.includes(props.item.slug) ? (
              <WaitlistForm product={props.item.slug} locale={stripLocale} />
            ) : null}
            {isComingSoon || isOutOfStock ? (
              <Button href="/support" renderIcon={Help}>{copy.supportOptions}</Button>
            ) : portalUrl ? (
              <Button href={portalUrl} target="_blank" rel="noreferrer" renderIcon={Launch}>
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
