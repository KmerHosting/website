import { For } from 'solid-js'
import { Column, CopyButton, Grid, Link } from '@/carbon'
import { Application, CurrencyDollar, Launch, List, Time } from '@/carbon/icons'
import { docsHref } from '@/components/localized-href'
import { normalizeLocale } from '@/lib/locales'
import { domainSearchCopy } from '@/lib/domain-search-i18n'
import { planPageCopy } from '@/lib/plan-page-i18n'

const ENDPOINT = 'https://api.kmerhosting.com/domain-search'

const examples = [
  { query: 'domain=', value: 'example.com' },
  { query: 'domains=', value: 'example.com,example.net,example.org' },
]

// Same order as `apiNotes`: domains per request, requests per minute, what comes back, where to order.
const noteIcons = [List, Time, CurrencyDollar, Application]

export function DomainApiTutorial(props: { locale?: string }) {
  const copy = domainSearchCopy((props.locale ?? 'en'))
  const page = planPageCopy(props.locale ?? 'en')
  // "1. Check one domain": the two examples are alternatives, not steps.
  const name = (index: number) => (index === 0 ? copy.apiStepSingle : copy.apiStepBulk).replace(/^\p{Nd}+\s*[.．、)]\s*/u, '')

  return (
    <section data-kh-zone="domain-api" id="domain-search-api" class="section domain-api" aria-labelledby="domain-api-title">
      <Grid>
        <Column sm={4} md={8} lg={5}>
          <h2 id="domain-api-title" class="section__title">{copy.apiTitle}</h2>
          <p class="section__subtitle">{copy.apiSubtitle}</p>
          <p class="domain-api__links">
            <Link href={docsHref('/docs/developer/domain-search-api', normalizeLocale(props.locale ?? 'en') || 'en')} renderIcon={Launch}>{copy.apiDocsLink}</Link>
            <Link href="https://api.kmerhosting.com/docs" target="_blank" rel="noreferrer" renderIcon={Launch}>{copy.apiReferenceLink}</Link>
          </p>
        </Column>
        <Column sm={4} md={8} lg={11}>
          <ul class="domain-panels domain-api__examples" role="list">
            <For each={examples}>{(example, index) => (
              <li class="domain-panel">
                <div class="domain-api__head">
                  <h3>{name(index())}</h3>
                  <CopyButton text={`curl "${ENDPOINT}?${example.query}${example.value}"`} label={`${page.copyLabel}: ${name(index())}`} feedback={page.copied} />
                </div>
                <code dir="ltr">curl "{ENDPOINT}?<wbr />{example.query}<wbr /><b>{example.value}</b>"</code>
              </li>
            )}</For>
          </ul>
        </Column>
        <Column sm={4} md={8} lg={16}>
          <ul class="about-columns about-columns--four domain-api__notes" role="list" aria-label={copy.apiNotesTitle}>
            <For each={copy.apiNotes}>{(note, index) => {
              const Icon = noteIcons[index()] ?? List
              return <li><Icon size={20} class="support-icon" /><p>{note}</p></li>
            }}</For>
          </ul>
        </Column>
      </Grid>
    </section>
  )
}
