import type { Metadata } from '@/seo/metadata'
import { localizedMetadata, requestLocale } from '@/lib/seo-metadata'
import { Button, Column, Grid } from '@/carbon'
import { InfoSection } from '@/components/info-section'
import { getCatalogStatus } from '@/lib/catalog-availability'
import { liveServices } from '@/lib/live-catalog'
import type { CatalogItem } from '@/lib/catalog'
import { compareCopy } from '@/lib/trust-pages-i18n'

export function meta(): Metadata {
  const copy = compareCopy(requestLocale())
  return localizedMetadata({ title: copy.metaTitle, description: copy.metaDescription, robots: { index: true, follow: true } })
}

function lowestPrice(item?: CatalogItem) {
  const values = item?.pricing?.flatMap((group) => group.plans.map((plan) => plan.priceValue)).filter((value): value is number => typeof value === 'number' && value > 0) ?? []
  return values.length ? Math.min(...values) : null
}

export default function ComparePage() {
  const locale = requestLocale()
  const copy = compareCopy(locale)
  const prefix = locale === 'en' ? '' : `/${locale}`
  const services = liveServices()
  const bySlug = (slug: string) => services.find((item) => item.slug === slug)

  function priceAndStatus(slug: string): Array<[string, string]> {
    const item = bySlug(slug)
    const price = lowestPrice(item)
    const available = item ? getCatalogStatus(item) === 'available' : false
    return [
      [copy.rowLabels.price, available && price !== null ? `${copy.from} $${price.toFixed(2)}${copy.perMonth}` : copy.unavailable],
      [copy.rowLabels.status, available ? copy.statusAvailable : copy.statusOutOfStock],
    ]
  }

  const rows = (labels: string[], values: string[], slug: string): Array<[string, string]> => [
    ...labels.map((label, index): [string, string] => [label, values[index]]),
    ...priceAndStatus(slug),
  ]

  return (
    <main id="main-content" class="page-main">
      <section class="page-hero catalog-detail__hero" aria-labelledby="compare-title">
        <Grid>
          <Column sm={4} md={6} lg={10}>
            <h1 id="compare-title" class="catalog-detail__title">{copy.title}</h1>
            <p class="catalog-detail__subtitle">{copy.intro}</p>
            <div class="hero__actions">
              <Button href={`${prefix}/pricing`}>{copy.pricing}</Button>
            </div>
          </Column>
        </Grid>
      </section>
      <InfoSection id="compare-lxc" title="VPS Hosting (LXC)" intro={copy.vpsIntro} rows={rows(copy.vpsFeatures, copy.vpsLxc, 'lxc-vps-hosting')} />
      <InfoSection id="compare-kvm" title="VPS Hosting (KVM)" rows={rows(copy.vpsFeatures, copy.vpsKvm, 'kvm-vps-hosting')} alt />
      <InfoSection id="compare-directadmin" title="DirectAdmin" intro={copy.panelIntro} rows={rows(copy.panelFeatures, copy.panelDirectAdmin, 'shared-hosting-directadmin')} />
      <InfoSection id="compare-cpanel" title="cPanel" rows={rows(copy.panelFeatures, copy.panelCpanel, 'shared-hosting-cpanel')} alt />
      <InfoSection id="compare-note" title={copy.noteTitle} rows={[[copy.noteTitle, copy.note]]} />
    </main>
  )
}
