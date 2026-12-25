import { For } from 'solid-js'
import { Column, Grid } from '@/carbon'
import { Application, Checkmark, CurrencyDollar, Wikis } from '@/carbon/icons'
import type { CatalogItem } from '@/lib/catalog'

// One panel per benefit of the domain entry in lib/catalog.ts, with the features that explain it:
// [feature group, item] in the order of that file.
const panels = [
  { icon: CurrencyDollar, features: [[0, 3], [0, 0]] },
  { icon: Wikis, features: [[0, 2], [0, 1], [1, 2]] },
  { icon: Application, features: [[1, 1], [1, 0]] },
] as const

export function DomainBenefits(props: { item: CatalogItem; title: string }) {
  return (
    <section class="section domain-benefits" aria-labelledby="benefits-title">
      <Grid>
        <Column sm={4} md={8} lg={16}>
          <h2 id="benefits-title" class="section__title">{props.title}</h2>
          <p class="section__subtitle" itemProp="audience">{props.item.audience}</p>
          <ul class="domain-panels domain-panels--three" role="list">
            <For each={panels}>{(panel, index) => (
              <li class="domain-panel">
                <panel.icon size={24} class="support-icon" />
                <h3>{props.item.benefits[index()]}</h3>
                <ul class="catalog-checklist">
                  <For each={panel.features}>{([group, feature]) => (
                    <li class="catalog-checklist__item">
                      <Checkmark size={16} aria-hidden="true" class="catalog-checklist__icon" />
                      <span>{props.item.featureGroups[group]?.items[feature]}</span>
                    </li>
                  )}</For>
                </ul>
              </li>
            )}</For>
          </ul>
        </Column>
      </Grid>
    </section>
  )
}
