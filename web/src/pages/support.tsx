import { For } from 'solid-js'
import { requestLocale } from '@/request'
import type { Metadata } from '@/seo/metadata'
import { siteShellCopy } from '@/lib/site-i18n'
import { publicPagesCopy, supportRows } from '@/lib/public-pages-i18n'
import { commitmentsCopy } from '@/lib/commitments-i18n'
import { InfoSection } from '@/components/info-section'
import { BrevoChatButton } from '@/components/brevo-chat'
import {
  Button,
  Column,
  Grid,
  Layer,
  StructuredListBody,
  StructuredListCell,
  StructuredListRow,
  StructuredListWrapper,
} from '@/carbon'
import { Email, Help, Information } from '@/carbon/icons'
import { HomeCtaSection } from '@/components/sections/home-cta-section'
import { homeExtraCopy } from '@/lib/home-extra-i18n'
import { localizedMetadata } from '@/lib/seo-metadata'

const baseMetadata: Metadata = {
  title: 'Support',
  description: 'KmerHosting support channels, scope, response expectations and incident communication.',
  alternates: { canonical: 'https://kmerhosting.com/support' },
  openGraph: {
    title: 'Support',
    description: 'Support channels, scope and response expectations for KmerHosting services.',
    url: 'https://kmerhosting.com/support',
    type: 'website',
  },
}

export default function SupportPage() {
  const locale = requestLocale()
  const shell = siteShellCopy(locale)
  const copy = publicPagesCopy(locale)
  const commitments = commitmentsCopy(locale)
  const { supportScope, requestChecklist } = supportRows(locale)
  return (
    <main id="main-content" class="page-main">
      <section class="page-hero catalog-detail__hero" aria-labelledby="support-title">
        <Grid>
          <Column sm={4} md={6} lg={10}>
            
            <h1 id="support-title" class="catalog-detail__title">{copy.supportTitle}</h1>
            <p class="catalog-detail__subtitle">{copy.supportIntro}</p>
            <p class="legal-policy-page__date">{commitments.updated}</p>
            <div class="hero__actions">
              <Button href="mailto:support@kmerhosting.com">{copy.emailSupport}</Button>
              <BrevoChatButton label={copy.liveChat} kind="secondary" />
              <Button href="/help" kind="tertiary">{shell.helpCenter}</Button>
            </div>
          </Column>
        </Grid>
      </section>

      <section class="section" aria-labelledby="support-expectations-title">
        <Grid>
          <Column sm={4} md={4} lg={5}>
            <h2 id="support-expectations-title" class="section__title">{copy.noHiddenPromise}</h2>
            <p class="section__subtitle">{copy.responseBody}</p>
          </Column>
          <Column sm={4} md={4} lg={{ span: 10, offset: 1 }}>
            <Layer>
              <StructuredListWrapper aria-label={copy.supportChannels}>
                <StructuredListBody>
                  <StructuredListRow>
                    <StructuredListCell><Email size={20} aria-hidden="true" /></StructuredListCell>
                    <StructuredListCell><strong>{copy.email}</strong><p>{copy.emailBody}</p></StructuredListCell>
                  </StructuredListRow>
                  <StructuredListRow>
                    <StructuredListCell><Help size={20} aria-hidden="true" /></StructuredListCell>
                    <StructuredListCell><strong>{copy.liveChat}</strong><p>{copy.liveChatBody}</p></StructuredListCell>
                  </StructuredListRow>
                  <StructuredListRow>
                    <StructuredListCell><Information size={20} aria-hidden="true" /></StructuredListCell>
                    <StructuredListCell><strong>{copy.incidents}</strong><p>{copy.incidentsBody}</p></StructuredListCell>
                  </StructuredListRow>
                </StructuredListBody>
              </StructuredListWrapper>
            </Layer>
            <div class="hero__actions">
              <Button href="https://status.kmerhosting.com" target="_blank" rel="noreferrer" kind="tertiary">{shell.systemStatus}</Button>
            </div>
          </Column>
        </Grid>
      </section>

      <InfoSection
        id="response-targets"
        title={commitments.support.title}
        intro={commitments.support.intro}
        rows={commitments.support.rows.map(([request, target]): [string, string] => [request, target])}
        alt
      />

      <section class="section" aria-labelledby="support-scope-title">
        <Grid>
          <Column sm={4} md={4} lg={5}>
            <h2 id="support-scope-title" class="section__title">{copy.routeRequest}</h2>
          </Column>
          <Column sm={4} md={4} lg={{ span: 10, offset: 1 }}>
            <Layer>
              <StructuredListWrapper aria-label={copy.supportScope}>
                <StructuredListBody>
                  <For each={supportScope}>{([title, description]) => (
                    <StructuredListRow>
                      <StructuredListCell><strong>{title}</strong></StructuredListCell>
                      <StructuredListCell><p>{description}</p></StructuredListCell>
                    </StructuredListRow>
                  )}</For>
                </StructuredListBody>
              </StructuredListWrapper>
            </Layer>
          </Column>
        </Grid>
      </section>

      <section class="section products-section" id="managed-vps-support" aria-labelledby="managed-vps-support-title">
        <Grid>
          <Column sm={4} md={4} lg={5}>
            <h2 id="managed-vps-support-title" class="section__title">{copy.managedVpsSupportTitle}</h2>
            <p class="section__subtitle">{copy.managedVpsSupportIntro}</p>
          </Column>
          <Column sm={4} md={4} lg={{ span: 10, offset: 1 }}>
            <Layer>
              <StructuredListWrapper aria-label={copy.managedVpsScope}>
                <StructuredListBody>
                  <StructuredListRow>
                    <StructuredListCell><strong>{copy.managedVpsIncluded}</strong></StructuredListCell>
                    <StructuredListCell><p>{copy.managedVpsIncludedBody}</p></StructuredListCell>
                  </StructuredListRow>
                  <StructuredListRow>
                    <StructuredListCell><strong>{copy.managedVpsBestEffort}</strong></StructuredListCell>
                    <StructuredListCell><p>{copy.managedVpsBestEffortBody}</p></StructuredListCell>
                  </StructuredListRow>
                  <StructuredListRow>
                    <StructuredListCell><strong>{copy.managedVpsExcluded}</strong></StructuredListCell>
                    <StructuredListCell><p>{copy.managedVpsExcludedBody}</p></StructuredListCell>
                  </StructuredListRow>
                  <StructuredListRow>
                    <StructuredListCell><strong>{copy.managedVpsRefusal}</strong></StructuredListCell>
                    <StructuredListCell><p>{copy.managedVpsRefusalBody}</p></StructuredListCell>
                  </StructuredListRow>
                </StructuredListBody>
              </StructuredListWrapper>
            </Layer>
            <div class="hero__actions">
              <Button href="/terms#service-responsibilities-infrastructure" kind="tertiary">{copy.managedVpsTermsLink}</Button>
            </div>
          </Column>
        </Grid>
      </section>

      <section class="section" aria-labelledby="support-request-title">
        <Grid>
          <Column sm={4} md={4} lg={5}>
            <h2 id="support-request-title" class="section__title">{copy.usefulContext}</h2>
          </Column>
          <Column sm={4} md={4} lg={{ span: 10, offset: 1 }}>
            <Layer>
              <StructuredListWrapper aria-label={copy.checklist}>
                <StructuredListBody>
                  <For each={requestChecklist}>{([title, description]) => (
                    <StructuredListRow>
                      <StructuredListCell><strong>{title}</strong></StructuredListCell>
                      <StructuredListCell><p>{description}</p></StructuredListCell>
                    </StructuredListRow>
                  )}</For>
                </StructuredListBody>
              </StructuredListWrapper>
            </Layer>
          </Column>
        </Grid>
      </section>
      <HomeCtaSection copy={homeExtraCopy(locale)} locale={locale} />
    </main>
  )
}

export function meta(): Metadata {
  return localizedMetadata(baseMetadata)
}
