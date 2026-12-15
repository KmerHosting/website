import { For } from 'solid-js'
import {
  Button,
  Column,
  Grid,
  StructuredListBody,
  StructuredListCell,
  StructuredListRow,
  StructuredListWrapper,
  Tile,
} from '@/carbon'
import type { CatalogItem } from '@/lib/catalog'
import { panelDemoForGroup, type PanelDemo } from '@/lib/panel-demos'
import { orderCopy } from '@/lib/order-i18n'
import { panelDemoText } from '@/lib/legal-index-i18n'
import { publicPagesCopy } from '@/lib/public-pages-i18n'

function panelDemoFor(item: CatalogItem): PanelDemo | null {
  for (const { title } of item.pricing ?? []) {
    const demo = panelDemoForGroup(title)
    if (demo) return demo
  }
  return null
}

export function PanelDemoSection(props: { item: CatalogItem; locale?: string }) {
  const demo = panelDemoFor(props.item)
  const copy = publicPagesCopy((props.locale ?? 'en'))

  if (!demo) return null

  return (
    <section class="section catalog-demo" aria-labelledby="catalog-demo-title">
      <Grid>
        <Column sm={4} md={4} lg={5}>
          <h2 id="catalog-demo-title" class="section__title">{copy.tryPanel.replace('{{panel}}', demo.name)}</h2>
        </Column>
        <Column sm={4} md={4} lg={{ span: 10, offset: 1 }}>
          <Tile class="catalog-demo__tile">
            <div class="catalog-demo__summary">
              {demo.logo ? <img class="catalog-demo__logo" src={demo.logo} alt={`${demo.name} logo`} /> : null}
              <div>
                <p class="catalog-demo__name">{demo.name}</p>
                <p class="catalog-demo__description">{copy.openPanelDemo}</p>
              </div>
            </div>

            <Button
              class="catalog-demo__button"
              href={demo.href}
              target="_blank"
              rel="noreferrer"
              kind="tertiary"
            >
              <span class="catalog-demo__button-content">
                {demo.logo ? <img src={demo.logo} alt="" aria-hidden="true" /> : null}
                <span>{copy.demo}</span>
              </span>
            </Button>

            {demo.credentials ? (
              <div class="catalog-demo__credentials">
                <p class="catalog-demo__credentials-title">{copy.demoCredentials}</p>
                <StructuredListWrapper isCondensed aria-label={copy.demoCredentials}>
                  <StructuredListBody>
                    <For each={demo.credentials}>{({ label, value }, index) => (
                      <StructuredListRow>
                        <StructuredListCell>{demo.key === 'directadmin' ? panelDemoText((props.locale ?? 'en'), (index() + 2) as 2 | 3 | 4, label) : label}</StructuredListCell>
                        <StructuredListCell>
                          <code class="catalog-demo__credential-value">{value}</code>
                        </StructuredListCell>
                      </StructuredListRow>
                    )}</For>
                  </StructuredListBody>
                </StructuredListWrapper>
                <p class="catalog-demo__credentials-note">{demo.key === 'email' ? orderCopy((props.locale ?? 'en')).sendingOff : copy.demoPasswordNote}</p>
              </div>
            ) : null}
          </Tile>
        </Column>
      </Grid>
    </section>
  )
}
