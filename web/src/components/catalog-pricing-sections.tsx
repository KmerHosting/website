// Pricing sections of a service page (island): one section per pricing group, with a billing
// term switcher where the group has terms and one table row per plan, with its order link.
import { createSignal, For, onMount, Show } from 'solid-js'
import { createStore } from 'solid-js/store'
import { Button, Column, ContentSwitcher, Grid, Table, Tag } from '@/carbon'
import { Checkmark } from '@/carbon/icons'
import type { PricingGroup, PricingPlan } from '@/lib/catalog'
import { isCatalogUnavailable } from '@/lib/catalog'
import { registrationLabel } from '@/lib/cadence'
import type { OrderCopy } from '@/lib/order-i18n'
import { orderLink } from '@/lib/order-links'
import { BrevoChatButton } from '@/components/brevo-chat'
import type { PlanCell, PlanTable } from '@/lib/plan-table'
import { fetchLivePrices, priceChanges } from '@/lib/live-prices'

export type CatalogPricingCopy = { talkSupport: string; billedFor: string; outOfStock: string; comingSoon: string; plan: string; price: string; common: string }

export type CatalogPricingProps = {
  slug: string
  pricing: PricingGroup[]
  /** One per group, in the same order (lib/plan-table.ts). */
  tables: PlanTable[]
  locale: string
  copy: CatalogPricingCopy
  order: OrderCopy
}

function money(value: number) {
  return `$${value.toFixed(2)}`
}

/** The price written in a feature, as "$15.98" in every language. */
function featurePrice(feature: string) {
  const found = feature.match(/\d+[.,]\d{2}/)?.[0]
  return found ? `$${found.replace(',', '.')}` : '–'
}

function PricingGroupSection(props: { slug: string; group: PricingGroup; table: PlanTable; first: boolean; locale: string; copy: CatalogPricingCopy; order: OrderCopy }) {
  const [term, setTerm] = createSignal(0)
  const group = () => props.group
  const headingId = () => `${props.slug}-${group().title.replaceAll(' ', '-').toLowerCase()}`
  const localized = (href: string) => (props.locale === 'en' ? href : `/${props.locale}${href}`)
  const selected = () => group().billingTerms?.[term()]
  const cell = (plan: PricingPlan, value: PlanCell) => (typeof value === 'string' ? value : featurePrice(plan.features[value.feature] ?? ''))
  const link = (plan: PricingPlan) => {
    const value = orderLink(props.slug, group(), plan, selected()?.months)
    if (value) return value.external ? value : { ...value, href: localized(value.href) }
    const url = group().externalUrl
    return url ? { href: url, external: true } : null
  }

  return (
    <section id={props.first ? 'pricing' : undefined} data-kh-zone="plans.table" class="section catalog-pricing" aria-labelledby={headingId()}>
      <Grid>
        <Column sm={4} md={8} lg={16}>
          <div class="plan-head">
            <h2 id={headingId()} class="section__title">{group().title}</h2>
            <Show when={isCatalogUnavailable(group().status)}>
              <Tag class="kh-dot" type={group().status === 'out-of-stock' ? 'red' : 'blue'}>{group().status === 'out-of-stock' ? props.copy.outOfStock : props.copy.comingSoon}</Tag>
            </Show>
            <Show when={group().billingTerms}>
              {(terms) => (
                <ContentSwitcher
                  class="pricing-term-switcher plan-head__terms"
                  data-kh-track="plan.period"
                  periodOf={(name) => terms().find((item) => item.label === name)?.months}
                  items={terms().map((item) => ({ name: item.label, text: item.discountPercent ? `${item.label} −${item.discountPercent}%` : item.label }))}
                  selectedIndex={term()}
                  onChange={(next) => {
                    const index = terms().findIndex((item) => item.label === next.name)
                    if (index >= 0) setTerm(index)
                  }}
                  aria-label={group().title}
                />
              )}
            </Show>
          </div>
          <Show
            when={!isCatalogUnavailable(group().status)}
            fallback={<BrevoChatButton label={props.copy.talkSupport} kind="tertiary" />}
          >
            <Table
              class="plan-table"
              aria-label={group().title}
              head={
                <>
                  <th scope="col">{props.copy.plan}</th>
                  <For each={props.table.columns}>{(label) => <th scope="col">{label}</th>}</For>
                  <th scope="col">{props.copy.price}</th>
                  <th scope="col"><span class="cds--visually-hidden">{props.order.order}</span></th>
                </>
              }
            >
              <For each={group().plans}>
                {(plan, index) => {
                  const monthly = () => {
                    const value = selected()
                    return value && plan.priceValue !== undefined ? plan.priceValue * (1 - value.discountPercent / 100) : undefined
                  }
                  const total = () => {
                    const value = selected()
                    const price = monthly()
                    return value && price !== undefined && value.months > 1 ? price * value.months : undefined
                  }
                  const more = () => (props.table.long ? [] : props.table.rest[index()] ?? [])
                  return (
                    <tr>
                      <th scope="row">
                        <strong>{plan.name}</strong>
                        <span>{plan.description}</span>
                        <Show when={more().length}><span>{more().map((position) => plan.features[position]).join(', ')}</span></Show>
                      </th>
                      <For each={props.table.cells[index()] ?? []}>{(value, column) => <td data-label={props.table.columns[column()]}><bdi>{cell(plan, value)}</bdi></td>}</For>
                      <td class="plan-table__price">
                        <strong>{monthly() !== undefined ? money(monthly()!) : plan.price}</strong>
                        <small>{plan.cadence === 'registration' ? null : registrationLabel(plan.cadence, props.locale)}</small>
                        <Show when={total() !== undefined}><small class="plan-table__total">{props.copy.billedFor} {money(total()!)}</small></Show>
                      </td>
                      <td class="plan-table__order">
                        <Show when={link(plan)}>
                          {(target) => (
                            <Button href={target().href} target={target().external ? '_blank' : undefined} rel={target().external ? 'noreferrer' : undefined} kind="tertiary" size="sm" aria-label={`${props.order.order}: ${plan.name}`}>{props.order.order}</Button>
                          )}
                        </Show>
                      </td>
                    </tr>
                  )
                }}
              </For>
            </Table>
            <Show when={props.table.common.length && group().plans.length > 1}>
              <div class="plan-common" classList={{ 'plan-common--few': props.table.common.length < 4 }}>
                <h3>{props.copy.common}</h3>
                <ul class="catalog-checklist">
                  <For each={props.table.common}>{(position) => (
                    <li class="catalog-checklist__item"><Checkmark size={16} aria-hidden="true" class="catalog-checklist__icon" /><span>{group().plans[0].features[position]}</span></li>
                  )}</For>
                </ul>
              </div>
            </Show>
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
      {(group, index) => <PricingGroupSection slug={props.slug} group={group} table={props.tables[index()]} first={index() === 0} locale={props.locale} copy={props.copy} order={props.order} />}
    </For>
  )
}
