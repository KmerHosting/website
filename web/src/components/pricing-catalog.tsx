// Pricing catalog (island): the category switcher and the price groups under it. Order links
// and panel demos are resolved on the server (sections/pricing-catalog.tsx) and passed in.
import { createSignal, For, onMount, Show } from 'solid-js'
import { createStore } from 'solid-js/store'
import type { KmerLocale } from '@/lib/locales'
import { registrationLabel } from '@/lib/cadence'
import { Button, Column, ContentSwitcher, Grid, Layer, Link, Tag } from '@/carbon'
import { Checkmark, Help, View } from '@/carbon/icons'
import type { CatalogStatus, PricingCategory, PricingGroup } from '@/lib/catalog'
import type { PricingCopy } from '@/lib/pricing-i18n'
import type { OrderCopy } from '@/lib/order-i18n'
import type { OrderLink } from '@/lib/order-links'
import type { PanelDemo } from '@/lib/panel-demos'
import { PricingCard } from '@/components/pricing-card'
import { PanelDemoButton, PanelDemoDetails } from '@/components/panel-demo-inline'
import { fetchLivePrices, priceChanges } from '@/lib/live-prices'

const pricingViews = ['All', 'Hosting', 'Domains', 'Email', 'Other'] as const
type PricingView = (typeof pricingViews)[number]
export type ClientPricingCopy = Omit<PricingCopy, 'groupsShown'>

export type PricingEntry = {
  group: PricingGroup
  serviceSlug: string
  category: PricingCategory
  note: string | null
  /** Panel demo for the group, null when it has none or is unavailable. */
  demo: PanelDemo | null
  /** Order link of each plan, in the order of group.plans. */
  links: (OrderLink | null)[]
}

export type PricingCatalogProps = {
  compact: boolean
  entries: PricingEntry[]
  locale: KmerLocale
  copy: ClientPricingCopy
  order: OrderCopy
}

function isUnavailable(status?: CatalogStatus) {
  return status === 'coming-soon' || status === 'out-of-stock'
}

function statusLabel(status: CatalogStatus | undefined, copy: ClientPricingCopy) {
  if (status === 'coming-soon') return copy.comingSoon
  if (status === 'out-of-stock') return copy.outOfStock
  return ''
}

export function pricingHref(href: string, locale: KmerLocale) {
  if (!href.startsWith('/') || href.startsWith('//') || locale === 'en') return href
  return `/${locale}${href}`
}

const monthly: Partial<Record<KmerLocale, string>> = {
  fr: '/mois', es: '/mes', pt: '/mês', de: '/Monat', 'zh-Hans': '/月', 'zh-Hant': '/月', ar: '/شهر', hi: '/माह', pa: '/ਮਹੀਨਾ', gu: '/મહિને', mr: '/महिना', te: '/నెల', ta: '/மாதம்', bn: '/মাস', id: '/bulan', ja: '/月', ru: '/мес.', it: '/mese', ko: '/월', tr: '/ay', vi: '/tháng', ur: '/ماہ', nl: '/maand', pl: '/mies.', fa: '/ماه',
}

export function localizedCadence(cadence: string, locale: KmerLocale) {
  if (cadence !== '/month') return registrationLabel(cadence, locale)
  return monthly[locale] ?? cadence
}

function viewLabel(view: PricingView, copy: ClientPricingCopy) {
  if (view === 'All') return copy.all
  if (view === 'Hosting') return copy.hosting
  if (view === 'Domains') return copy.domains
  if (view === 'Email') return copy.email
  return copy.other
}

function PriceGroup(props: { entry: PricingEntry; compact: boolean; locale: KmerLocale; copy: ClientPricingCopy; order: OrderCopy }) {
  const [demoOpen, setDemoOpen] = createSignal(false)
  const group = () => props.entry.group
  const status = () => group().status ?? 'available'
  const english = () => props.locale === 'en'

  return (
    <div class="price-group">
      <div class="price-group__intro">
        <div>
          <h3>{props.copy.serviceLabels[props.entry.serviceSlug] ?? group().title}</h3>
        </div>
        <Show
          when={!isUnavailable(status())}
          fallback={<Tag class="kh-dot" type={status() === 'out-of-stock' ? 'red' : 'blue'}>{statusLabel(status(), props.copy)}</Tag>}
        >
          <div class="price-group__actions">
            <Show when={props.entry.demo}>
              {(demo) => <PanelDemoButton demo={demo()} copy={props.order} open={demoOpen()} onToggle={() => setDemoOpen((open) => !open)} />}
            </Show>
            <Link href={pricingHref(`/services/${props.entry.serviceSlug}`, props.locale)} renderIcon={View}>{props.copy.serviceDetails}</Link>
          </div>
        </Show>
      </div>
      <Show when={props.entry.demo && demoOpen() ? props.entry.demo : null}>
        {(demo) => <PanelDemoDetails demo={demo()} copy={props.order} />}
      </Show>
      <Show when={english() && (props.entry.note || group().noteLink)}>
        <p class="pricing-note">
          {props.entry.note}
          <Show when={group().noteLink}>
            {(noteLink) => <>{props.entry.note ? ' ' : null}<Link href={noteLink().href} target="_blank" rel="noreferrer">{noteLink().label}</Link></>}
          </Show>
        </p>
      </Show>
      <Show
        when={!isUnavailable(status())}
        fallback={<Button href={pricingHref('/support', props.locale)} kind="tertiary" renderIcon={Help}>{props.copy.supportOptions}</Button>}
      >
        <Layer>
          <div class="pricing-grid">
            <For each={group().plans}>
              {(plan, index) => {
                const features = () => (props.compact ? plan.previewFeatures ?? plan.features.slice(0, 3) : plan.features)
                const link = () => {
                  const value = props.entry.links[index()] ?? null
                  return value && !value.external ? { ...value, href: pricingHref(value.href, props.locale) } : value
                }
                return (
                  <PricingCard orderLabel={props.order.order} link={link()}>
                    <h4>{plan.name}</h4>
                    <strong>{plan.price}<small>{localizedCadence(plan.cadence, props.locale)}</small></strong>
                    <Show when={english()}><p>{plan.description}</p></Show>
                    <Show when={english()}>
                      <ul class="pricing-card__features" aria-label={`${plan.name} ${props.compact ? props.copy.featurePreview : props.copy.features}`}>
                        <For each={features()}>{(feature) => <li><Checkmark size={16} aria-hidden="true" />{feature}</li>}</For>
                      </ul>
                    </Show>
                  </PricingCard>
                )
              }}
            </For>
          </div>
        </Layer>
      </Show>
    </div>
  )
}

export function PricingCatalog(props: PricingCatalogProps) {
  const [view, setView] = createSignal<PricingView>('All')
  // Rendered with the prices of the build; a price changed since then is shown once the live
  // list arrives.
  const [entries, setEntries] = createStore(props.entries)
  onMount(() => {
    void fetchLivePrices().then((prices) => {
      if (!prices) return
      entries.forEach((entry, index) => {
        for (const change of priceChanges([entry.group], prices)) {
          setEntries(index, 'group', 'plans', change.plan, { price: change.price, priceValue: change.priceValue })
        }
      })
    })
  })
  const visible = () => (view() === 'All' ? entries : entries.filter(({ category }) => category === view()))
  const titleId = () => (props.compact ? 'pricing-title' : 'pricing-catalog-title')

  return (
    <section id={props.compact ? 'pricing' : undefined} class={`section pricing-section${props.compact ? ' pricing-scene' : ''}`} aria-labelledby={titleId()}>
      <Grid>
        <Column sm={4} md={8} lg={16}>
          <h2 id={titleId()} class="section__title">
            {props.compact ? props.copy.compactTitle : props.copy.fullTitle}
          </h2>
          <p class="section__subtitle" data-reveal={props.compact ? '' : undefined}>
            {props.compact ? props.copy.compactSubtitle : props.copy.fullSubtitle}
          </p>
          <ContentSwitcher
            class="pricing-switcher"
            items={pricingViews.map((name) => ({ name, text: viewLabel(name, props.copy) }))}
            selectedIndex={pricingViews.indexOf(view())}
            onChange={({ name }) => {
              if (pricingViews.includes(name as PricingView)) setView(name as PricingView)
            }}
            aria-label={props.copy.filterAria}
          />
          <p class="sr-only" role="status" aria-live="polite">{visible().length} {props.copy.label}</p>
          <div class="pricing-results">
            <For each={visible()}>
              {(entry) => <PriceGroup entry={entry} compact={props.compact} locale={props.locale} copy={props.copy} order={props.order} />}
            </For>
          </div>
          <Show when={props.compact}>
            <Button href={pricingHref('/pricing', props.locale)} kind="tertiary" renderIcon={View}>{props.copy.viewAllPricing}</Button>
          </Show>
        </Column>
      </Grid>
    </section>
  )
}
