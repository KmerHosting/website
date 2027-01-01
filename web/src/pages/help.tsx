import { For } from 'solid-js'
import { requestLocale } from '@/request'
import type { Metadata } from '@/seo/metadata'
import { docsHref } from '@/components/localized-href'
import { siteShellCopy } from '@/lib/site-i18n'
import { helpCopy } from '@/lib/help-i18n'
import helpTopics from '@/lib/i18n/help-topics.json'
import { ClickableTile, Column, Grid } from '@/carbon'
import {
  Application,
  Chat,
  CheckmarkFilled,
  Code,
  Currency,
  DataCenter,
  Document,
  Email,
  Headset,
  Wikis,
  Launch,
  VirtualMachine,
  Tools,
  UserFollow,
} from '@/carbon/icons'
import { HomeCtaSection } from '@/components/sections/home-cta-section'
import { homeExtraCopy } from '@/lib/home-extra-i18n'
import { localizedMetadata, pageSeo } from '@/lib/seo-metadata'
import { ManualDownloadButton } from '@/components/sections/islands'

const baseMetadata: Metadata = {
  title: 'Help Center',
  description: 'Find KmerHosting product guides, account and billing help, developer documentation, troubleshooting and support.',
  alternates: { canonical: 'https://kmerhosting.com/help' },
  openGraph: {
    title: 'Help Center',
    description: 'Choose the KmerHosting guide, documentation or support path that matches what you need to do.',
    url: 'https://kmerhosting.com/help',
    type: 'website',
  },
}

const helpChoices = [
  {
    title: 'Start with KmerHosting',
    description: 'Create an account, add credit, choose a live service and understand which customer portal to use.',
    href: '/docs/quickstart',
    icon: UserFollow,
  },
  {
    title: 'Account and billing',
    description: 'Manage account credit, invoices, receipts, renewals, notifications and account settings.',
    href: '/docs/console/account-and-billing',
    icon: Currency,
  },
  {
    title: 'Domains and DNS',
    description: 'Search, register, transfer, renew and secure domains, then configure nameservers and DNS records.',
    href: '/docs/services/domains',
    icon: Wikis,
  },
  {
    title: 'Professional email',
    description: 'Provision a domain, verify DNS, create mailboxes and connect webmail or an email client.',
    href: '/docs/services/email-hosting',
    icon: Email,
  },
  {
    title: 'Shared Hosting',
    description: 'Use cPanel or DirectAdmin, open File Manager, review resources, renew, upgrade or cancel a plan.',
    href: '/docs/services/shared-hosting',
    icon: DataCenter,
  },
  {
    title: 'LXC and KVM',
    description: 'Operate an instance safely, understand snapshots, networking, terminal access and product differences.',
    href: '/docs/services/lxc-vps',
    icon: VirtualMachine,
  },
  {
    title: 'Developer tools',
    description: 'Create a secure API key and use the REST API, SDKs, CLI or MCP server.',
    href: '/docs/developer/overview',
    icon: Code,
  },
  {
    title: 'Troubleshooting',
    description: 'Resolve access, credentials, DNS, provisioning and operation-status problems before contacting support.',
    href: '/docs/troubleshooting/overview',
    icon: Tools,
  },
] as const

export default function HelpPage() {
  const locale = requestLocale()
  const copy = siteShellCopy(locale)
  const help = helpCopy(locale)
  const topics = (helpTopics as Record<string, string[]>)[locale]
  const shortcuts = [
    { label: copy.dash, href: 'https://dash.kmerhosting.com', icon: Application },
    { label: copy.documentation, href: '/docs', icon: Document },
    { label: copy.systemStatus, href: 'https://status.kmerhosting.com', icon: CheckmarkFilled },
    { label: copy.liveChat, href: '/support', icon: Chat, chat: true },
    { label: copy.support, href: '/support', icon: Headset },
  ]
  return (
    <main id="main-content" class="page-main help-page">
      <section data-kh-zone="help-center.hero" class="page-hero help-center__intro" aria-labelledby="help-center-title">
        <Grid>
          <Column sm={4} md={7} lg={11}>
            <h1 id="help-center-title">{help.question}</h1>
            <p>{help.intro}</p>
            <div class="hero__actions">
              <ManualDownloadButton manual="guide" locale={locale} />
            </div>
          </Column>
        </Grid>
      </section>

      <nav class="help-center__shortcuts" aria-label={help.resources}>
        <Grid>
          <Column sm={4} md={8} lg={16}>
            <ul role="list">
              <For each={shortcuts}>{(shortcut) => (
                <li>
                  <ClickableTile href={docsHref(shortcut.href, locale)} class="help-center__shortcut" data-kh-livechat={shortcut.chat ? '' : undefined}>
                    <shortcut.icon size={20} class="support-icon" />
                    <span>{shortcut.label}</span>
                  </ClickableTile>
                </li>
              )}</For>
            </ul>
          </Column>
        </Grid>
      </nav>

      <section data-kh-zone="help-topics" class="help-center__choices" aria-labelledby="help-topics-title">
        <Grid>
          <Column sm={4} md={8} lg={16}>
            <h2 id="help-topics-title" class="section__title">{help.topics}</h2>
            <ul class="support-grid" role="list">
              <For each={helpChoices}>{({ title, description, href, icon: Icon }, index) => (
                <li class="support-channel">
                  <ClickableTile href={docsHref(href, locale)} class="support-channel__link">
                    <span class="support-channel__head">
                      <Icon size={24} class="support-icon" />
                      <Launch size={16} class="support-channel__go" />
                    </span>
                    <h3>{topics?.[index() * 2] ?? title}</h3>
                    <p>{topics?.[index() * 2 + 1] ?? description}</p>
                  </ClickableTile>
                </li>
              )}</For>
            </ul>
          </Column>
        </Grid>
      </section>
      <HomeCtaSection copy={homeExtraCopy(locale)} locale={locale} />
    </main>
  )
}

export function meta(): Metadata {
  return localizedMetadata(baseMetadata, (locale) => pageSeo(locale, siteShellCopy(locale).helpCenter, helpCopy(locale).intro))
}
