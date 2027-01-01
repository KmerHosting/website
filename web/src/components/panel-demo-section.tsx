import { For } from 'solid-js'
import { Button, Column, CopyButton, Grid } from '@/carbon'
import { Launch } from '@/carbon/icons'
import { findCatalogItem, type CatalogItem } from '@/lib/catalog'
import { panelDemoForGroup, type PanelDemo } from '@/lib/panel-demos'
import { orderCopy } from '@/lib/order-i18n'
import { panelDemoText } from '@/lib/legal-index-i18n'
import { planPageCopy } from '@/lib/plan-page-i18n'
import { publicPagesCopy } from '@/lib/public-pages-i18n'

// The demo is matched on the English group titles; the item on the page is already translated.
function panelDemoFor(slug: string): PanelDemo | null {
  for (const { title } of findCatalogItem(slug)?.pricing ?? []) {
    const demo = panelDemoForGroup(title)
    if (demo) return demo
  }
  return null
}

/** The demo of the control panel, straight on the page: no box and no table. */
export function PanelDemoSection(props: { item: CatalogItem; locale?: string }) {
  const locale = props.locale ?? 'en'
  const demo = panelDemoFor(props.item.slug)
  const copy = publicPagesCopy(locale)
  const page = planPageCopy(locale)

  if (!demo) return null

  return (
    <section data-kh-zone="catalog-demo" class="section panel-try" aria-labelledby="catalog-demo-title">
      <Grid>
        <Column sm={4} md={8} lg={16}>
          <div class="panel-try__head">
            {demo.logo ? <img class="panel-try__logo" src={demo.logo} alt="" width="40" height="40" /> : null}
            <div class="panel-try__text">
              <h2 id="catalog-demo-title" class="section__title">{copy.tryPanel.replace('{{panel}}', demo.name)}</h2>
              <p>{copy.openPanelDemo}</p>
            </div>
            <Button href={demo.href} target="_blank" rel="noreferrer" kind="tertiary" renderIcon={Launch}>{copy.demo}</Button>
          </div>
          {demo.credentials ? (
            <>
              <dl class="panel-try__logins" aria-label={copy.demoCredentials}>
                <For each={demo.credentials}>{({ label, value }, index) => {
                  const name = demo.key === 'directadmin' ? panelDemoText(locale, (index() + 2) as 2 | 3 | 4, label) : label === 'Password' ? orderCopy(locale).password : label
                  return (
                    <div>
                      <dt>{name}</dt>
                      <dd>
                        <code>{value}</code>
                        <CopyButton text={value} label={`${page.copyLabel}: ${name}`} feedback={page.copied} />
                      </dd>
                    </div>
                  )
                }}</For>
              </dl>
              <p class="panel-try__note">{demo.key === 'email' ? orderCopy(locale).sendingOff : copy.demoPasswordNote}</p>
            </>
          ) : null}
        </Column>
      </Grid>
    </section>
  )
}
