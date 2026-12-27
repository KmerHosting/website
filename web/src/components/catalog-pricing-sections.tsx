// Pricing sections of a service page (island): one section per pricing group, with a billing
// term switcher where the group has terms. Same output as components/catalog-pricing-sections.tsx.
import { createSignal, For, onMount, Show } from 'solid-js'
import { createStore } from 'solid-js/store'
import { Button, Column, ContentSwitcher, Grid, Layer, Link, Tag } from '@/carbon'
import { Checkmark, Launch } from '@/carbon/icons'
import type { PricingGroup } from '@/lib/catalog'
import { isCatalogUnavailable } from '@/lib/catalog'
import { getVisiblePricingNote } from '@/lib/pricing'
import { registrationLabel } from '@/lib/cadence'
import type { OrderCopy } from '@/lib/order-i18n'
import { orderLink } from '@/lib/order-links'
import { BrevoChatButton } from '@/components/brevo-chat'
import { PricingCard } from '@/components/pricing-card'
import { fetchLivePrices, priceChanges } from '@/lib/live-prices'

export type CatalogPricingCopy = { openServicePortal: string; talkSupport: string; billedFor: string; save: string; outOfStock: string; comingSoon: string }

export type CatalogPricingProps = {
  slug: string
  pricing: PricingGroup[]
  locale: string
  copy: CatalogPricingCopy
  order: OrderCopy
}

function money(value: number) {
  return `$${value.toFixed(2)}`
}

function PricingGroupSection(props: { slug: string; group: PricingGroup; first: boolean; locale: string; copy: CatalogPricingCopy; order: OrderCopy }) {
  const [term, setTerm] = createSignal(0)
  const group = () => props.group
  const headingId = () => `${props.slug}-${group().title.replaceAll(' ', '-').toLowerCase()}`
  const note = () => getVisiblePricingNote(group())
  const localized = (href: string) => (props.locale === 'en' ? href : `/${props.locale}${href}`)

  return (
    <section id={props.first ? 'pricing' : undefined} class="section catalog-pricing" aria-labelledby={headingId()}>
      <Grid>
        <Column sm={4} md={8} lg={16}>
          <div class="price-group__intro">
            <div>
              <h2 id={headingId()} class="section__title">{group().title}</h2>
            </div>
            <Show
              when={isCatalogUnavailable(group().status)}
              fallback={
                <Show when={group().externalUrl}>
                  {(url) => <Button data-carbon-action="Open service portal" href={url()} target="_blank" rel="noreferrer" kind="tertiary" renderIcon={Launch}>{props.copy.openServicePortal}</Button>}
                </Show>
              }
            >
              <Tag class="kh-dot" type={group().status === 'out-of-stock' ? 'red' : 'blue'}>{group().status === 'out-of-stock' ? props.copy.outOfStock : props.copy.comingSoon}</Tag>
            </Show>
          </div>
          <Show when={note() || group().noteLink}>
            <p class="pricing-note">
              {note()}
              <Show when={group().noteLink}>
                {(noteLink) => <>{note() ? ' ' : null}<Link href={noteLink().href} target="_blank" rel="noreferrer">{noteLink().label}</Link></>}
              </Show>
            </p>
          </Show>
          <Show when={group().billingTerms}>
            {(terms) => (
              <ContentSwitcher
                class="pricing-term-switcher"
                items={terms().map((item) => ({ name: item.label, text: `${item.label} (${item.discountPercent}% off)` }))}
                selectedIndex={term()}
                onChange={(selected) => {
                  const index = terms().findIndex((item) => item.label === selected.name)
                  if (index >= 0) setTerm(index)
                }}
                aria-label={`${group().title} billing term`}
              />
            )}
          </Show>
          <Show
            when={!isCatalogUnavailable(group().status)}
            fallback={<BrevoChatButton label={props.copy.talkSupport} kind="tertiary" />}
          >
            <Layer>
              <div class="pricing-grid catalog-pricing-grid">
                <For each={group().plans}>
                  {(plan) => {
                    const selected = () => group().billingTerms?.[term()]
                    const monthly = () => {
                      const value = selected()
                      return value && plan.priceValue !== undefined ? plan.priceValue * (1 - value.discountPercent / 100) : undefined
                    }
                    const total = () => {
                      const value = selected()
                      const price = monthly()
                      return value && price !== undefined ? price * value.months : undefined
                    }
                    const link = () => {
                      const value = orderLink(props.slug, group(), plan, selected()?.months)
                      return value && !value.external ? { ...value, href: localized(value.href) } : value
                    }
                    return (
                      <PricingCard orderLabel={props.order.order} link={link()}>
                        <h3>{plan.name}</h3>
                        <strong>{monthly() !== undefined ? money(monthly()!) : plan.price}<small>{registrationLabel(plan.cadence, props.locale)}</small></strong>
                        <Show when={selected() && total() !== undefined}>
                          <span class="pricing-card__billing"><span>{props.copy.billedFor} {money(total()!)}</span><span>{selected()!.label}</span><span>{props.copy.save} {selected()!.discountPercent}%</span></span>
                        </Show>
                        <p>{plan.description}</p>
                        <ul class="pricing-card__features">
                          <For each={plan.features}>{(feature) => <li><Checkmark size={16} aria-hidden="true" />{feature}</li>}</For>
                        </ul>
                      </PricingCard>
                    )
                  }}
                </For>
              </div>
            </Layer>
          </Show>
        </Column>
      </Grid>
    </section>
  )
}

export function CatalogPricingSections(props: CatalogPricingProps) {
  // Rendered with the prices of the build; a price changed since then is shown once the live
  // list arrives.
  const [pricing, setPricing] = createStore(props.pricing)
  onMount(() => {
    void fetchLivePrices().then((prices) => {
      if (!prices) return
      for (const change of priceChanges(pricing, prices)) {
        setPricing(change.group, 'plans', change.plan, change.values)
      }
    })
  })
  return (
    <For each={pricing}>
      {(group, index) => <PricingGroupSection slug={props.slug} group={group} first={index() === 0} locale={props.locale} copy={props.copy} order={props.order} />}
    </For>
  )
}
