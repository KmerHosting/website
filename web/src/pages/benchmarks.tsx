// Comparison of our VPS plans with other providers. It opens with a notice: we wrote it, from public
// data, and the official pages stay the reference. Data in lib/benchmarks.ts.
import { For, type JSX } from 'solid-js'
import type { Metadata } from '@/seo/metadata'
import { localizedMetadata, requestLocale } from '@/lib/seo-metadata'
import { Button, Column, Grid, Table } from '@/carbon'
import { ChevronDown, Information, Launch } from '@/carbon/icons'
import { availability, checkedOn, commands, pages, results, sizes, sources, type Offer } from '@/lib/benchmarks'
import { benchmarksCopy } from '@/lib/benchmarks-i18n'
import { detailCopy } from '@/lib/detail-content'
import { liveServices } from '@/lib/live-catalog'
import { compareCopy } from '@/lib/trust-pages-i18n'

const OURS = 'KmerHosting'
const official = new Map(sources)

export function meta(): Metadata {
  const copy = benchmarksCopy(requestLocale())
  return localizedMetadata({ title: copy.metaTitle, description: copy.metaDescription, robots: { index: true, follow: true } })
}

type Row = Offer & { ours?: Record<string, string> }

const dollars = (row: Row) => (row.price.startsWith('$') ? Number(row.price.slice(1)) : null)

/** A provider's name, linked to the official page its figures come from. */
function Provider(props: { name: string; page?: string }) {
  const href = props.page ? official.get(props.page) : undefined
  return href ? <a href={href} target="_blank" rel="noreferrer nofollow">{props.name}<Launch size={16} aria-hidden="true" /></a> : <>{props.name}</>
}

function Section(props: { id: string; title: string; intro?: JSX.Element; split?: boolean; children: JSX.Element }) {
  return (
    <section data-kh-zone={`benchmarks-${props.id}`} class="section" id={props.id} aria-labelledby={`${props.id}-title`}>
      <Grid>
        <Column sm={4} md={8} lg={16}>
          <div class={props.split ? 'detail-split' : undefined}>
            <div>
              <h2 id={`${props.id}-title`} class="section__title">{props.title}</h2>
              {props.intro ? <p class="section__subtitle">{props.intro}</p> : null}
            </div>
            {props.children}
          </div>
        </Column>
      </Grid>
    </section>
  )
}

export default function BenchmarksPage() {
  const locale = requestLocale()
  const copy = benchmarksCopy(locale)
  const words = detailCopy(locale)
  const { from } = compareCopy(locale)
  const prefix = locale === 'en' ? '' : `/${locale}`
  const date = new Intl.DateTimeFormat(`${locale}-u-ca-gregory-nu-latn`, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${checkedOn}T00:00:00Z`))
  const number = new Intl.NumberFormat(`${locale}-u-nu-latn`)
  const plans = liveServices().find((item) => item.slug === 'lxc-vps-hosting')?.pricing?.flatMap((group) => group.plans) ?? []
  const [noticeStart, noticeEnd] = copy.notice.split('{date}')

  // Our plan goes where its price puts it; prices in euros stay where the provider list has them.
  function rows(size: (typeof sizes)[number]): Row[] {
    const plan = plans.find((item) => item.name === size.plan)
    const amount = (unit: string) => plan?.features.find((text) => text.includes(unit))?.match(/^\d+(?: [GT]B)?/)?.[0] ?? ''
    const price = plan?.priceValue
    if (typeof price !== 'number') return [...size.offers]
    const ours: Row = {
      provider: OURS, cpu: Number(amount('vCPU')), storage: amount('SSD'), traffic: amount('traffic'), price: `$${price.toFixed(2)}`,
      ours: { 'data-kh-live-from': JSON.stringify([[plan?.liveKey ?? null, price]]), 'data-kh-live-price': price.toFixed(2) },
    }
    const next = size.offers.findIndex((offer) => { const value = dollars(offer); return value === null || value > price })
    const at = next < 0 ? size.offers.length : next
    return [...size.offers.slice(0, at), ours, ...size.offers.slice(at)]
  }

  function notes(offers: readonly Offer[]) {
    const upfront = offers.find((offer) => offer.then)
    const starting = offers.some((offer) => offer.from && offer.price.startsWith('$'))
    return [
      upfront ? `* ${copy.noteUpfront.replace('{price}', upfront.then!)}` : '',
      offers.some((offer) => offer.setup) ? copy.noteSetup : '',
      starting ? copy.noteFrom.replace('{from}', from) : copy.noteEuro,
    ].filter(Boolean).join(' ')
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
    <main id="main-content" class="page-main detail-page benchmarks">
      <script type="application/ld+json" innerHTML={JSON.stringify(pageData)} />
      <Grid>
        <Column sm={4} md={8} lg={16}>
          <aside class="bench-notice" aria-label={copy.noticeTitle}>
            <Information size={24} aria-hidden="true" />
            <div>
              <strong>{copy.noticeTitle}</strong>
              <p>{noticeStart}<time dateTime={checkedOn}>{date}</time>{noticeEnd} <a href="#benchmarks-sources">{copy.sourcesTitle}</a></p>
            </div>
          </aside>
        </Column>
      </Grid>
      <section data-kh-zone="benchmarks.hero" class="page-hero catalog-detail__hero" aria-labelledby="benchmarks-title">
        <Grid>
          <Column sm={4} md={8} lg={12}>
            <h1 id="benchmarks-title" class="catalog-detail__title">{copy.title}</h1>
            <p class="catalog-detail__subtitle">{copy.intro}</p>
            <div class="hero__actions">
              <Button href={`${prefix}/vps-hosting`}>{copy.plans}</Button>
              <Button href="#benchmarks-measured" kind="tertiary">{copy.seeSpeeds}</Button>
            </div>
          </Column>
        </Grid>
      </section>

      <Section id="benchmarks-prices" title={copy.priceTitle} intro={`${copy.priceIntro} ${copy.bars}`}>
        <div class="bench-sizes">
          <For each={sizes}>{(size) => {
            const list = rows(size)
            const highest = Math.max(...list.map((row) => dollars(row) ?? 0))
            return (
              <div class="bench-card">
                <h3><bdi dir="ltr">{words.text(size.memory)} RAM</bdi></h3>
                <Table class="bench-table" aria-label={`${copy.priceTitle}: ${size.memory}`} head={<For each={[copy.provider, copy.price, 'vCPU', copy.storage, copy.traffic]}>{(label) => <th scope="col">{label}</th>}</For>}>
                  <For each={list}>{(row) => {
                    const value = dollars(row)
                    return (
                      <tr class={row.ours ? 'bench-table__ours' : undefined}>
                        <th scope="row"><Provider name={row.provider} page={pages[row.provider]?.plans} /></th>
                        <td class="bench-price">
                          <span>{row.from ? `${from} ` : ''}<strong {...row.ours}>{row.price}</strong>{row.then ? ' *' : ''}</span>
                          {value === null ? <small>{copy.euros}</small> : <i style={{ 'inline-size': `${(value / highest) * 100}%` }} aria-hidden="true" />}
                        </td>
                        <td data-label="vCPU">{row.cpu}</td>
                        <td data-label={copy.storage}><bdi>{words.text(row.storage)}</bdi></td>
                        <td data-label={copy.traffic}><bdi>{row.traffic ? words.text(row.traffic) : copy.unlimited}</bdi></td>
                      </tr>
                    )
                  }}</For>
                </Table>
                <p class="bench-card__note">{notes(size.offers)}</p>
              </div>
            )
          }}</For>
        </div>
      </Section>

      <Section id="benchmarks-included" title={copy.includedTitle} intro={copy.includedIntro} split>
        <div class="bench-card">
          <Table class="bench-table bench-table--included" aria-label={copy.includedTitle} head={<For each={[copy.provider, copy.availability, copy.ipv4, copy.server]}>{(label) => <th scope="col">{label}</th>}</For>}>
            <For each={availability}>{([provider, value]) => {
              const ours = provider === OURS
              return (
                <tr class={ours ? 'bench-table__ours' : undefined}>
                  <th scope="row"><Provider name={provider} page={pages[provider]?.sla ?? pages[provider]?.plans} /></th>
                  <td data-label={copy.availability}>{`${number.format(value)}%`}</td>
                  <td data-label={copy.ipv4}>{ours ? copy.shared : copy.dedicated}</td>
                  <td data-label={copy.server}>{ours ? copy.container : copy.machine}</td>
                </tr>
              )
            }}</For>
          </Table>
        </div>
      </Section>

      <Section id="benchmarks-measured" title={copy.measuredTitle} intro={copy.measuredIntro}>
        <dl class="bench-speeds">
          <For each={results}>{([test, detail, median, low, high]) => {
            const [unit, ...context] = detail.replace('sysbench ', '').split(', ').reverse()
            return (
              <div>
                <dt>{copy.tests[test]}{context.length ? <span><bdi dir="ltr">{context.reverse().join(', ')}</bdi></span> : null}</dt>
                <dd class="bench-speeds__value"><strong>{number.format(median)}</strong> <bdi dir="ltr">{unit}</bdi></dd>
                <dd>
                  <span class="bench-range" aria-hidden="true">
                    <i style={{ 'inset-inline-start': `${(low / high) * 100}%`, 'inline-size': `${100 - (low / high) * 100}%` }} />
                    <b style={{ 'inset-inline-start': `${(median / high) * 100}%` }} />
                  </span>
                  <small>{words.value([number.format(low), number.format(high)])}</small>
                </dd>
              </div>
            )
          }}</For>
        </dl>
      </Section>

      <Section id="benchmarks-method" title={copy.methodTitle} split>
        <div>
          <For each={copy.method}>{([title, text]) => <div class="bench-method"><h3>{title}</h3><p>{text}</p></div>}</For>
          <details class="detail-more">
            <summary data-kh-track="details.toggle"><h3>{copy.commandsTitle}</h3><ChevronDown size={20} aria-hidden="true" /></summary>
            <div class="detail-more__body">
              <p>{copy.commandsIntro}</p>
              <pre class="bench-commands" dir="ltr" tabindex="0"><code>{commands}</code></pre>
            </div>
          </details>
        </div>
      </Section>

      <Section id="benchmarks-sources" title={copy.sourcesTitle} intro={copy.sourcesIntro} split>
        <ul class="bench-sources" role="list">
          <For each={sources}>{([label, href]) => <li><a href={href} target="_blank" rel="noreferrer nofollow">{label}<Launch size={16} aria-hidden="true" /></a></li>}</For>
        </ul>
      </Section>
    </main>
  )
}
