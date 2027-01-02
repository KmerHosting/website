// Compare page: two products side by side per question, as tables.
import { servicePath } from '@/lib/service-landing'
import { For, Show } from 'solid-js'
import type { Metadata } from '@/seo/metadata'
import { localizedMetadata, requestLocale } from '@/lib/seo-metadata'
import { Button, Column, Grid, Link, StructuredListBody, StructuredListCell, StructuredListHead, StructuredListRow, StructuredListWrapper, Tag } from '@/carbon'
import { Application, Code, CurrencyDollar, DataBase, Headset, Launch, Renew, Security, Terminal, User, VirtualMachine } from '@/carbon/icons'
import type { IconComponent } from '@/carbon/icon'
import { MigrateNote } from '@/components/migrate-note'
import { localizedHref } from '@/components/localized-href'
import { getCatalogStatus } from '@/lib/catalog-availability'
import { liveServices } from '@/lib/live-catalog'
import { normalizeLocale } from '@/lib/locales'
import { siteShellCopy } from '@/lib/site-i18n'
import { liveFrom, lowestPrice } from '@/lib/starting-price'
import { compareCopy } from '@/lib/trust-pages-i18n'

export function meta(): Metadata {
  const copy = compareCopy(requestLocale())
  return localizedMetadata({ title: copy.metaTitle, description: copy.metaDescription, robots: { index: true, follow: true } })
}

type Product = { slug: string; name: string; logo?: string; values: string[] }

function CompareTable(props: { id: string; title: string; intro: string; features: string[]; icons: IconComponent[]; products: Product[] }) {
  const locale = requestLocale()
  const copy = compareCopy(locale)
  const site = normalizeLocale(locale) || 'en'
  const services = liveServices()
  const products = props.products.map((product) => {
    const item = services.find(({ slug }) => slug === product.slug)
    const price = lowestPrice(item)
    const available = item ? getCatalogStatus(item) === 'available' : false
    return { ...product, available, price: available ? price : null, live: price === null ? {} : liveFrom(item, price) }
  })
  return (
    <section data-kh-zone={props.id.replace(/-title$/, '')} class="section" aria-labelledby={props.id}>
      <Grid>
        <Column sm={4} md={8} lg={16}>
          <h2 id={props.id} class="section__title">{props.title}</h2>
          <p class="section__subtitle">{props.intro}</p>
          <StructuredListWrapper class="compare-table" aria-label={props.title}>
            <StructuredListHead>
              <StructuredListRow head>
                <StructuredListCell head class="compare-table__corner" />
                <For each={products}>{(product) => (
                  <StructuredListCell head>
                    <span class="compare-table__name">
                      {product.logo ? <img src={product.logo} alt="" width="24" height="24" /> : <VirtualMachine size={24} class="support-icon" />}
                      {product.name}
                    </span>
                    <Show when={product.price !== null}>
                      <span class="compare-table__price">{copy.from} <strong {...product.live}>{`$${product.price!.toFixed(2)}`}</strong>{copy.perMonth}</span>
                    </Show>
                    <Tag class="kh-dot" type={product.available ? 'green' : 'red'}>{product.available ? copy.statusAvailable : copy.statusOutOfStock}</Tag>
                    <Link href={localizedHref(servicePath(product.slug), site)} renderIcon={Launch} aria-label={`${copy.see}: ${product.name}`}>{copy.see}</Link>
                  </StructuredListCell>
                )}</For>
              </StructuredListRow>
            </StructuredListHead>
            <StructuredListBody>
              <For each={props.features}>{(feature, index) => {
                const Icon = props.icons[index()]
                return (
                  <StructuredListRow>
                    <StructuredListCell class="compare-table__feature"><Icon size={20} class="support-icon" />{feature}</StructuredListCell>
                    <For each={products}>{(product) => <StructuredListCell>{product.values[index()]}</StructuredListCell>}</For>
                  </StructuredListRow>
                )
              }}</For>
            </StructuredListBody>
          </StructuredListWrapper>
        </Column>
      </Grid>
    </section>
  )
}

export default function ComparePage() {
  const locale = requestLocale()
  const copy = compareCopy(locale)
  const site = normalizeLocale(locale) || 'en'
  return (
    <main id="main-content" class="page-main compare-page">
      <section data-kh-zone="compare.hero" class="page-hero catalog-detail__hero" aria-labelledby="compare-title">
        <Grid>
          <Column sm={4} md={8} lg={12}>
            <h1 id="compare-title" class="catalog-detail__title">{copy.title}</h1>
            <p class="catalog-detail__subtitle">{copy.intro}</p>
            <div class="hero__actions">
              <Button href={localizedHref('/pricing', site)} renderIcon={CurrencyDollar}>{copy.pricing}</Button>
            </div>
          </Column>
        </Grid>
      </section>
      <CompareTable
        id="compare-vps"
        title={siteShellCopy(site).navVps}
        intro={copy.vpsIntro}
        features={copy.vpsFeatures}
        icons={[User, Terminal, Security, DataBase]}
        products={[
          { slug: 'lxc-vps-hosting', name: 'VPS Hosting (LXC)', values: copy.vpsLxc },
          { slug: 'kvm-vps-hosting', name: 'VPS Hosting (KVM)', values: copy.vpsKvm },
        ]}
      />
      {/* The first panel row only repeats the panel's name, already at the top of its column. */}
      <CompareTable
        id="compare-panels"
        title={copy.panelTitle}
        intro={copy.panelIntro}
        features={copy.panelFeatures.slice(1)}
        icons={[Application, Security, Renew, Code]}
        products={[
          { slug: 'shared-hosting-directadmin', name: 'DirectAdmin', logo: '/platform-logos/directadmin.svg', values: copy.panelDirectAdmin.slice(1) },
          { slug: 'shared-hosting-cpanel', name: 'cPanel', logo: '/platform-logos/cpanel.svg', values: copy.panelCpanel.slice(1) },
        ]}
      />
      <section data-kh-zone="compare-note" class="section compare-note" aria-labelledby="compare-note">
        <Grid>
          <Column sm={4} md={8} lg={16}>
            <div class="compare-note__row">
              <Headset size={24} class="support-icon" />
              <div>
                <h2 id="compare-note">{copy.noteTitle}</h2>
                <p>{copy.note}</p>
                <MigrateNote locale={site} />
              </div>
              <Link href={localizedHref('/support', site)} renderIcon={Launch}>{siteShellCopy(site).support}</Link>
            </div>
          </Column>
        </Grid>
      </section>
    </main>
  )
}
