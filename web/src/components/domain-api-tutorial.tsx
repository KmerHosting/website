import { For } from 'solid-js'
import { Column, CopyButton, Grid, Link } from '@/carbon'
import { Checkmark, Launch } from '@/carbon/icons'
import { domainSearchCopy } from '@/lib/domain-search-i18n'
import { planPageCopy } from '@/lib/plan-page-i18n'

const ENDPOINT = 'https://api.kmerhosting.com/domain-search'

const examples = [
  `curl "${ENDPOINT}?domain=example.com"`,
  `curl "${ENDPOINT}?domains=example.com,example.net,example.org"`,
]

export function DomainApiTutorial(props: { locale?: string }) {
  const copy = domainSearchCopy((props.locale ?? 'en'))

  const page = planPageCopy(props.locale ?? 'en')

  return (
    <section id="domain-search-api" class="section domain-api" aria-labelledby="domain-api-title">
      <Grid>
        <Column sm={4} md={8} lg={16}>
          <h2 id="domain-api-title" class="section__title">{copy.apiTitle}</h2>
          <p class="section__subtitle">{copy.apiSubtitle}</p>
          <dl class="domain-api__examples">
            <For each={examples}>{(example, index) => {
              const name = index() === 0 ? copy.apiStepSingle : copy.apiStepBulk
              return (
                <div>
                  <dt>{name}</dt>
                  <dd dir="ltr">
                    <code>{example}</code>
                    <CopyButton text={example} label={`${page.copyLabel}: ${name}`} feedback={page.copied} />
                  </dd>
                </div>
              )
            }}</For>
          </dl>
          <ul class="catalog-checklist domain-api__notes" aria-label={copy.apiNotesTitle}>
            <For each={copy.apiNotes}>{(note) => (
              <li class="catalog-checklist__item">
                <Checkmark size={16} aria-hidden="true" class="catalog-checklist__icon" />
                <span>{note}</span>
              </li>
            )}</For>
          </ul>
          <p class="domain-api__links">
            <Link href="/docs/developer/domain-search-api" renderIcon={Launch}>{copy.apiDocsLink}</Link>
            <Link href="https://api.kmerhosting.com/docs" target="_blank" rel="noreferrer" renderIcon={Launch}>{copy.apiReferenceLink}</Link>
          </p>
        </Column>
      </Grid>
    </section>
  )
}
