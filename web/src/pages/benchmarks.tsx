import { For, type JSX } from 'solid-js'
import type { Metadata } from '@/seo/metadata'
import { localizedMetadata, requestLocale } from '@/lib/seo-metadata'
import {
  Button,
  Column,
  Grid,
  Layer,
  Link,
  StructuredListBody,
  StructuredListCell,
  StructuredListHead,
  StructuredListRow,
  StructuredListWrapper,
} from '@/carbon'
import { InfoSection } from '@/components/info-section'
import { availability, checkedOn, commands, results, sizes, sources } from '@/lib/benchmarks'
import { benchmarksCopy } from '@/lib/benchmarks-i18n'
import { liveServices } from '@/lib/live-catalog'
import { compareCopy } from '@/lib/trust-pages-i18n'

const OURS = 'KmerHosting'

export function meta(): Metadata {
  const copy = benchmarksCopy(requestLocale())
  return localizedMetadata({ title: copy.metaTitle, description: copy.metaDescription, robots: { index: true, follow: true } })
}

type TableRow = { cells: JSX.Element[]; ours?: boolean }

/** One table; `groups` puts a heading row above each set of rows. */
function DataTable(props: { label: string; head: string[]; groups: Array<{ title?: string; rows: TableRow[] }> }) {
  return (
    <div class="benchmark-table" tabindex="0" role="region" aria-label={props.label}>
      <StructuredListWrapper class="commitment-table" aria-label={props.label}>
        <StructuredListHead>
          <StructuredListRow head>
            <For each={props.head}>{(label) => <StructuredListCell head>{label}</StructuredListCell>}</For>
          </StructuredListRow>
        </StructuredListHead>
        <StructuredListBody>
          <For each={props.groups}>{(group) => (
            <>
              {group.title ? (
                <StructuredListRow class="benchmark-table__group">
                  <StructuredListCell noWrap><strong>{group.title}</strong></StructuredListCell>
                  <For each={props.head.slice(1)}>{() => <StructuredListCell />}</For>
                </StructuredListRow>
              ) : null}
              <For each={group.rows}>{(row) => (
                <StructuredListRow class={row.ours ? 'benchmark-table__ours' : undefined}>
                  <For each={row.cells}>{(cell, index) => (
                    <StructuredListCell>{index() === 0 && row.ours ? <strong>{cell}</strong> : cell}</StructuredListCell>
                  )}</For>
                </StructuredListRow>
              )}</For>
            </>
          )}</For>
        </StructuredListBody>
      </StructuredListWrapper>
    </div>
  )
}

function TableSection(props: { id: string; title: string; intro: string; alt?: boolean; children: JSX.Element }) {
  return (
    <section class={props.alt ? 'section products-section' : 'section'} aria-labelledby={props.id}>
      <Grid>
        <Column sm={4} md={8} lg={16}>
          <h2 id={props.id} class="section__title">{props.title}</h2>
          <p class="section__subtitle">{props.intro}</p>
          <Layer>{props.children}</Layer>
        </Column>
      </Grid>
    </section>
  )
}

export default function BenchmarksPage() {
  const locale = requestLocale()
  const copy = benchmarksCopy(locale)
  const { from } = compareCopy(locale)
  const prefix = locale === 'en' ? '' : `/${locale}`
  const date = new Intl.DateTimeFormat(`${locale}-u-ca-gregory-nu-latn`, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${checkedOn}T00:00:00Z`))
  const number = new Intl.NumberFormat(`${locale}-u-nu-latn`)
  const percent = (value: number) => `${number.format(value)}%`
  const plans = liveServices().find((item) => item.slug === 'lxc-vps-hosting')?.pricing?.flatMap((group) => group.plans) ?? []

  function sizeRows(size: (typeof sizes)[number]) {
    const plan = plans.find((item) => item.name === size.plan)
    const amount = (unit: string) => plan?.features.find((text) => text.includes(unit))?.match(/^\d+(?: [GT]B)?/)?.[0] ?? ''
    const price = plan?.priceValue
    const live = typeof price === 'number'
      ? { 'data-kh-live-from': JSON.stringify([[plan?.liveKey ?? null, price]]), 'data-kh-live-price': price.toFixed(2) }
      : {}
    return [
      {
        ours: true,
        cells: [OURS, typeof price === 'number' ? <span {...live}>{`$${price.toFixed(2)}`}</span> : '', amount('vCPU'), amount('SSD'), amount('traffic')],
      },
      ...size.offers.map((offer) => ({
        cells: [offer.provider, `${offer.from ? `${from} ` : ''}${offer.price}${offer.mark ? ' *' : ''}`, String(offer.cpu), offer.storage, offer.traffic ?? copy.unlimited],
      })),
    ]
  }

  const pageData = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: copy.title,
    description: copy.metaDescription,
    url: `https://kmerhosting.com${prefix}/benchmarks`,
    inLanguage: locale,
    dateModified: checkedOn,
  }

  return (
    <main id="main-content" class="page-main">
      <script type="application/ld+json" innerHTML={JSON.stringify(pageData)} />
      <section class="catalog-detail__hero" aria-labelledby="benchmarks-title">
        <Grid>
          <Column sm={4} md={6} lg={10}>
            <h1 id="benchmarks-title" class="catalog-detail__title">{copy.title}</h1>
            <p class="catalog-detail__subtitle">{copy.intro}</p>
            <p class="legal-policy-page__date">{copy.checked.replace('{date}', date)}</p>
            <div class="hero__actions">
              <Button href={`${prefix}/vps-hosting`}>{copy.plans}</Button>
              <Button href="#benchmarks-measured" kind="tertiary">{copy.seeSpeeds}</Button>
            </div>
          </Column>
        </Grid>
      </section>

      <InfoSection id="benchmarks-summary" title={copy.summaryTitle} rows={copy.summary} />

      <TableSection id="benchmarks-prices" title={copy.priceTitle} intro={copy.priceIntro} alt>
        <DataTable
          label={copy.priceTitle}
          head={[copy.provider, copy.price, 'vCPU', copy.storage, copy.traffic]}
          groups={sizes.map((size) => ({ title: `${size.memory} RAM`, rows: sizeRows(size) }))}
        />
      </TableSection>

      <TableSection id="benchmarks-included" title={copy.includedTitle} intro={copy.includedIntro}>
        <DataTable
          label={copy.includedTitle}
          head={[copy.provider, copy.availability, copy.ipv4, copy.server]}
          groups={[{ rows: availability.map(([provider, value]) => {
            const ours = provider === OURS
            return { ours, cells: [provider, percent(value), ours ? copy.shared : copy.dedicated, ours ? copy.container : copy.machine] }
          }) }]}
        />
      </TableSection>

      <TableSection id="benchmarks-measured" title={copy.measuredTitle} intro={copy.measuredIntro} alt>
        <DataTable
          label={copy.measuredTitle}
          head={[copy.test, copy.median, copy.range]}
          groups={[{ rows: results.map(([test, detail, median, low, high]) => ({
            cells: [`${copy.tests[test]} (${detail})`, number.format(median), <bdi dir="ltr">{`${number.format(low)} – ${number.format(high)}`}</bdi>],
          })) }]}
        />
      </TableSection>

      <InfoSection id="benchmarks-method" title={copy.methodTitle} rows={copy.method} />

      <TableSection id="benchmarks-commands" title={copy.commandsTitle} intro={copy.commandsIntro} alt>
        <pre class="benchmark-commands" dir="ltr" tabindex="0"><code>{commands}</code></pre>
      </TableSection>

      <TableSection id="benchmarks-sources" title={copy.sourcesTitle} intro={copy.sourcesIntro}>
        <ul class="benchmark-sources">
          <For each={sources}>{([label, href]) => <li><Link href={href} target="_blank" rel="noreferrer nofollow">{label}</Link></li>}</For>
        </ul>
      </TableSection>
    </main>
  )
}
