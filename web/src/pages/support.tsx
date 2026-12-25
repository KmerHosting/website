import { For, Show } from 'solid-js'
import { requestLocale } from '@/request'
import type { Metadata } from '@/seo/metadata'
import { isRtl } from '@/lib/locales'
import { siteShellCopy } from '@/lib/site-i18n'
import { publicPagesCopy, supportRows } from '@/lib/public-pages-i18n'
import { supportPageCopy } from '@/lib/support-page-i18n'
import { commitmentsCopy } from '@/lib/commitments-i18n'
import { STATUS_PAGE_URL, STATUS_SUPPORT_EMAIL, STATUS_WHATSAPP_NUMBER, STATUS_WHATSAPP_URL } from '@/lib/status-support'
import { ClickableTile, Column, CopyButton, Grid, Link, Tile } from '@/carbon'
import { ArrowRight, Chat, Checkmark, Email, Headset, Help, Launch, Migrate, MisuseOutline, Phone, Receipt, Security, ShoppingCatalog, Time, WarningAlt } from '@/carbon/icons'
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

// Same order as supportScope in lib/public-pages-i18n.ts.
const topicIcons = [WarningAlt, Receipt, Migrate, ShoppingCatalog]

/** "4 hours" with the number drawn large. The text itself, spaces included, stays as translated. */
function ResponseValue(props: { value: string }) {
  const parts = () => props.value.match(/^(\D*?)(\p{Nd}+)(.*)$/u) ?? ['', '', props.value, '']
  return <p class="support-target__value">{parts()[1]}<strong>{parts()[2]}</strong>{parts()[3]}</p>
}

export default function SupportPage() {
  const locale = requestLocale()
  const shell = siteShellCopy(locale)
  const copy = publicPagesCopy(locale)
  const page = supportPageCopy(locale)
  const commitments = commitmentsCopy(locale)
  const { supportScope, requestChecklist } = supportRows(locale)
  const channels = [
    { title: copy.email, line: STATUS_SUPPORT_EMAIL, href: `mailto:${STATUS_SUPPORT_EMAIL}`, icon: Email, kind: 'email' },
    { title: copy.liveChat, line: page.chatDays, href: '/support', icon: Chat, kind: 'chat' },
    { title: 'WhatsApp', line: STATUS_WHATSAPP_NUMBER, href: STATUS_WHATSAPP_URL, icon: Phone, kind: 'external' },
    { title: shell.helpCenter, line: page.helpLine, href: '/help', icon: Help, kind: 'page' },
  ] as const
  const managed = [
    { title: copy.managedVpsIncluded, text: copy.managedVpsIncludedBody, icon: Checkmark },
    { title: copy.managedVpsBestEffort, text: copy.managedVpsBestEffortBody, icon: Headset },
    { title: copy.managedVpsExcluded, text: copy.managedVpsExcludedBody, icon: MisuseOutline },
    { title: copy.managedVpsRefusal, text: copy.managedVpsRefusalBody, icon: Security },
  ]
  return (
    <main id="main-content" class="page-main support-page">
      <section class="page-hero catalog-detail__hero" aria-labelledby="support-title">
        <Grid>
          <Column sm={4} md={8} lg={16}>
            <h1 id="support-title" class="catalog-detail__title">{copy.supportTitle}</h1>
            <p class="catalog-detail__subtitle">{page.lead}</p>
            <p class="support-page__meta">
              <Link href={STATUS_PAGE_URL} target="_blank" renderIcon={Launch}>{shell.systemStatus}</Link>
              <span>{commitments.updated}</span>
            </p>
          </Column>
        </Grid>
      </section>

      <section class="section support-page__contact" aria-labelledby="support-channels-title">
        <Grid>
          <Column sm={4} md={8} lg={16}>
            <h2 id="support-channels-title" class="cds--visually-hidden">{copy.supportChannels}</h2>
            <ul class="support-grid" role="list">
              <For each={channels}>{(channel) => (
                <li class="support-channel">
                  <ClickableTile
                    href={channel.href}
                    class="support-channel__link"
                    target={channel.kind === 'external' ? '_blank' : undefined}
                    rel={channel.kind === 'external' ? 'noopener' : undefined}
                    data-kh-livechat={channel.kind === 'chat' ? '' : undefined}
                  >
                    <span class="support-channel__head">
                      <channel.icon size={24} class="support-icon" />
                      <Show when={channel.kind !== 'email'}>
                        {channel.kind === 'external' ? <Launch size={16} class="support-channel__go" /> : <ArrowRight size={16} class="support-channel__go" />}
                      </Show>
                    </span>
                    <h3>{channel.title}</h3>
                    <p><bdi>{channel.line}</bdi></p>
                  </ClickableTile>
                  <Show when={channel.kind === 'email'}>
                    <CopyButton class="support-channel__copy" align={isRtl(locale) ? 'bottom-start' : 'bottom-end'} text={STATUS_SUPPORT_EMAIL} label={page.copyEmail} feedback={page.copied} />
                  </Show>
                </li>
              )}</For>
            </ul>
          </Column>
        </Grid>
      </section>

      <section class="section" id="response-targets" aria-labelledby="response-targets-title">
        <Grid>
          <Column sm={4} md={8} lg={16}>
            <h2 id="response-targets-title" class="section__title">{commitments.support.title}</h2>
            <ul class="support-grid support-grid--three" role="list">
              <For each={commitments.support.rows}>{([request, target]) => (
                <li>
                  <Tile class="support-target">
                    <h3>{request}</h3>
                    <ResponseValue value={target} />
                  </Tile>
                </li>
              )}</For>
            </ul>
            <p class="support-page__note"><Time size={16} /><span>{commitments.support.intro}</span></p>
          </Column>
        </Grid>
      </section>

      <section class="section" aria-labelledby="support-scope-title">
        <Grid>
          <Column sm={4} md={8} lg={16}>
            <h2 id="support-scope-title" class="section__title">{page.topicsTitle}</h2>
            <ul class="support-grid" role="list">
              <For each={supportScope}>{([title, description], index) => {
                const Icon = topicIcons[index()] ?? Help
                return (
                  <li>
                    <Tile class="support-topic">
                      <Icon size={20} class="support-icon" />
                      <h3>{title}</h3>
                      <p>{description}</p>
                    </Tile>
                  </li>
                )
              }}</For>
            </ul>
          </Column>
        </Grid>
      </section>

      <section class="section" id="managed-vps-support" aria-labelledby="managed-vps-support-title">
        <Grid>
          <Column sm={4} md={8} lg={16}>
            <Tile class="support-managed">
              <div class="support-managed__intro">
                <h2 id="managed-vps-support-title" class="section__title">{copy.managedVpsScope}</h2>
                <p>{copy.managedVpsSupportIntro}</p>
                <Link href="/terms#service-responsibilities-infrastructure" renderIcon={ArrowRight}>{copy.managedVpsTermsLink}</Link>
              </div>
              <ul class="support-managed__scope" role="list">
                <For each={managed}>{(item) => (
                  <li>
                    <item.icon size={20} class="support-icon" />
                    <div>
                      <h3>{item.title}</h3>
                      <p>{item.text}</p>
                    </div>
                  </li>
                )}</For>
              </ul>
            </Tile>
          </Column>
        </Grid>
      </section>

      <section class="section support-page__last" aria-labelledby="support-request-title">
        <Grid>
          <Column sm={4} md={8} lg={16}>
            <h2 id="support-request-title" class="section__title">{page.beforeTitle}</h2>
            <p class="section__subtitle">{copy.usefulContext}</p>
            <ol class="support-grid support-steps" role="list">
              <For each={requestChecklist}>{([title, description], index) => (
                <li>
                  <span class="support-steps__number" aria-hidden="true">{index() + 1}</span>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </li>
              )}</For>
            </ol>
          </Column>
        </Grid>
      </section>
    </main>
  )
}

export function meta(): Metadata {
  return localizedMetadata(baseMetadata)
}
