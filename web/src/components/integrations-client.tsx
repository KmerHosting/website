// The /integrations page. Static except the "Copy code" buttons, which are islands.
// Only the server imports this file (island()).
import { For, Show } from 'solid-js'
import { Button, Column, Grid, Link, Tile } from '@/carbon'
import { Launch, LogoGithub } from '@/carbon/icons'
import { island } from '@/island'
import { docsHref } from '@/components/localized-href'
import type { KmerLocale } from '@/lib/locales'
import { QuickStartCopy } from '@/components/quick-start-copy'
import type { IntegrationsCopy } from '@/lib/integrations-i18n'

const integrations = [
  {
    id: 'mcp',
    name: 'MCP',
    descriptionKey: 'mcpDescription',
    bestForKey: 'mcpBestFor',
    logos: [
      ['/developer-tools/claude.svg', 'Claude', false],
      ['/developer-tools/openai.svg', 'ChatGPT', true],
      ['/developer-tools/gemini.svg', 'Gemini', false],
      ['/developer-tools/cursor.svg', 'Cursor', true],
      ['/developer-tools/mcp.svg', 'Others', true],
    ],
    quickStart: 'https://mcp.kmerhosting.com/mcp',
    github: 'https://github.com/KmerHosting/mcp',
    docs: '/docs/developer/mcp',
    service: 'https://mcp.kmerhosting.com/mcp',
  },
  {
    id: 'sdk',
    name: 'SDK',
    descriptionKey: 'sdkDescription',
    bestForKey: 'sdkBestFor',
    logos: [
      ['/developer-tools/typescript.svg', 'TypeScript', false],
      ['/developer-tools/python.svg', 'Python', false],
      ['/developer-tools/php.svg', 'PHP', false],
      ['/developer-tools/java.svg', 'Java', false],
      ['/stack-logos/rust.svg', 'Rust', true],
    ],
    quickStart: 'npm install @kmerhosting/sdk\nexport KMERHOSTING_API_KEY="kh_live_..."',
    github: 'https://github.com/KmerHosting/sdk',
    docs: '/docs/developer/sdk',
  },
  {
    id: 'api',
    name: 'REST API',
    descriptionKey: 'apiDescription',
    bestForKey: 'apiBestFor',
    logos: [['/developer-tools/openapi.svg', 'OpenAPI', true]],
    quickStart: 'curl https://api.kmerhosting.com/v1/services \\\n  -H "Authorization: Bearer $KMERHOSTING_API_KEY"',
    github: 'https://github.com/KmerHosting/api',
    docs: '/docs/developer/rest-api',
    service: 'https://api.kmerhosting.com/docs',
  },
  {
    id: 'cli',
    name: 'CLI',
    descriptionKey: 'cliDescription',
    bestForKey: 'cliBestFor',
    logos: [['/developer-tools/terminal.svg', 'Terminal', false]],
    quickStart: 'cargo install --locked --git https://github.com/KmerHosting/cli\nexport KMERHOSTING_API_KEY="kh_live_..."\nkmerhosting services list',
    github: 'https://github.com/KmerHosting/cli',
    docs: '/docs/developer/cli',
  },
] as const

const QuickStartCopyIsland = island('QuickStartCopy', QuickStartCopy)

export function IntegrationsClient(props: { copy: IntegrationsCopy; locale: KmerLocale }) {
  const copy = props.copy

  return (
    <main id="main-content" class="page-main">
      <section data-kh-zone="integrations.hero" class="page-hero catalog-detail__hero integrations-hero" aria-labelledby="integrations-title">
        <Grid>
          <Column sm={4} md={7} lg={11}>
            <h1 id="integrations-title" class="catalog-detail__title">{copy.title}</h1>
            <p class="catalog-detail__subtitle">{copy.intro}</p>
            <div class="hero__actions">
              <Button href={docsHref('/docs/developer/overview', props.locale)} target="_blank" rel="noreferrer" renderIcon={Launch}>
                {copy.documentation}
              </Button>
              <Button href="https://dash.kmerhosting.com/?view=api-keys" target="_blank" rel="noreferrer" kind="tertiary">
                {copy.securityTitle}
              </Button>
            </div>
          </Column>
        </Grid>
      </section>

      <section data-kh-zone="integration-options" class="section integrations-section" aria-labelledby="integration-options-title">
        <Grid>
          <Column sm={4} md={8} lg={16}>
            <div class="integrations-section__intro">
              <h2 id="integration-options-title" class="section__title">{copy.sectionTitle}</h2>
              <p class="section__subtitle">{copy.sectionIntro}</p>
            </div>

            <div class="integrations-grid">
              <For each={integrations}>{(integration) => {
                const description = copy[integration.descriptionKey]
                const bestFor = copy[integration.bestForKey]

                return (
                  <Tile class="integration-card">
                    <div class="integration-card__heading">
                      <div class="integration-card__brand">
                        <img src="/brand/logo-blue-transparent.png" alt="" width="44" height="44" />
                      </div>
                      <div>
                        <h3>{integration.name}</h3>
                        <p>{description}</p>
                      </div>
                    </div>

                    <div class="integration-card__logos" aria-label={integration.name}>
                      <For each={integration.logos}>{([src, label, mono]) => (
                        <span class="integration-logo">
                          <img
                            class={mono ? 'integration-logo__image integration-logo__image--mono' : 'integration-logo__image'}
                            src={src}
                            alt=""
                            width="26"
                            height="26"
                          />
                          <span>{label === 'Others' ? copy.others : label}</span>
                        </span>
                      )}</For>
                    </div>

                    <div class="integration-card__best-for">
                      <span>{copy.bestFor}</span>
                      <p>{bestFor}</p>
                    </div>

                    <div class="integration-card__quick-start">
                      <div class="integration-card__quick-start-heading">
                        <span>{copy.quickStart}</span>
                        <QuickStartCopyIsland value={integration.quickStart} label={copy.copyCode} copiedLabel={copy.copied} />
                      </div>
                      <pre><code>{integration.quickStart}</code></pre>
                    </div>

                    <div class="integration-card__actions">
                      <Button href={integration.github} target="_blank" rel="noreferrer" kind="secondary" size="sm" renderIcon={LogoGithub}>
                        {copy.sourceCode}
                      </Button>
                      <Button href={docsHref(integration.docs, props.locale)} target="_blank" rel="noreferrer" kind="tertiary" size="sm" renderIcon={Launch}>
                        {copy.documentation}
                      </Button>
                      <Show when={'service' in integration && integration.service}>
                        {(service) => <Link href={service()} target="_blank" rel="noreferrer">{copy.openService}</Link>}
                      </Show>
                    </div>
                  </Tile>
                )
              }}</For>
            </div>
          </Column>
        </Grid>
      </section>

      <section data-kh-zone="integrations-security" class="section products-section integrations-security" aria-labelledby="integrations-security-title">
        <Grid>
          <Column sm={4} md={5} lg={7}>
            <h2 id="integrations-security-title" class="section__title">{copy.securityTitle}</h2>
            <p class="section__subtitle">{copy.securityBody}</p>
            <Link href={docsHref('/docs/developer/api-keys', props.locale)} target="_blank" rel="noreferrer">{copy.documentation}</Link>
          </Column>
        </Grid>
      </section>
    </main>
  )
}
