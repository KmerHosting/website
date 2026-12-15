import { For } from 'solid-js'
import { Column, Grid, Link } from '@/carbon'
import { Launch } from '@/carbon/icons'
import { domainSearchCopy } from '@/lib/domain-search-i18n'

const ENDPOINT = 'https://api.kmerhosting.com/domain-search'

const singleExample = `curl "${ENDPOINT}?domain=example.com"`

const bulkExample = `curl "${ENDPOINT}?domains=example.com,example.net,example.org"`

const scriptExample = `const res = await fetch(
  "${ENDPOINT}?domain=example.com"
)

if (res.status === 429) {
  const wait = Number(res.headers.get("Retry-After"))
  throw new Error(\`Rate limited, retry in \${wait}s\`)
}

const { results } = await res.json()
for (const { domainName, registrar, price } of results) {
  console.log(
    domainName,
    registrar.status, // "available" | "unavailable" | "unknown" | "unsupported"
    price?.registration_price_usd
  )
}`

export function DomainApiTutorial(props: { locale?: string }) {
  const copy = domainSearchCopy((props.locale ?? 'en'))

  return (
    <section id="domain-search-api" class="section domain-api" aria-labelledby="domain-api-title">
      <Grid>
        <Column sm={4} md={4} lg={5}>
          <h2 id="domain-api-title" class="section__title">{copy.apiTitle}</h2>
          <p class="section__subtitle">{copy.apiSubtitle}</p>
          <p class="domain-api__links">
            <Link href="/docs/developer/domain-search-api" renderIcon={Launch}>{copy.apiDocsLink}</Link>
            <Link href="https://api.kmerhosting.com/docs" target="_blank" rel="noreferrer" renderIcon={Launch}>{copy.apiReferenceLink}</Link>
          </p>
        </Column>
        <Column sm={4} md={4} lg={{ span: 10, offset: 1 }}>
          <div class="domain-api__step">
            <h3>{copy.apiStepSingle}</h3>
            <pre tabIndex={0}><code>{singleExample}</code></pre>
          </div>
          <div class="domain-api__step">
            <h3>{copy.apiStepBulk}</h3>
            <pre tabIndex={0}><code>{bulkExample}</code></pre>
          </div>
          <div class="domain-api__step">
            <h3>{copy.apiStepScript}</h3>
            <pre tabIndex={0}><code>{scriptExample}</code></pre>
          </div>
          <div class="domain-api__step">
            <h3>{copy.apiNotesTitle}</h3>
            <ul class="domain-api__notes">
              <For each={copy.apiNotes}>{(note) => <li>{note}</li>}</For>
            </ul>
          </div>
        </Column>
      </Grid>
    </section>
  )
}
