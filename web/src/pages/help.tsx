import { For } from 'solid-js'
import { requestLocale } from '@/request'
import type { Metadata } from '@/seo/metadata'
import { siteShellCopy } from '@/lib/site-i18n'
import { helpCopy } from '@/lib/help-i18n'
import helpTopics from '@/lib/i18n/help-topics.json'
import { BrevoChatButton } from '@/components/brevo-chat'
import { Button, ClickableTile, Column, Grid, Layer } from '@/carbon'
import {
  ChevronRight,
  Code,
  Currency,
  DataCenter,
  Email,
  Wikis,
  Launch,
  ServerProxy,
  Tools,
} from '@/carbon/icons'
import { HomeCtaSection } from '@/components/sections/home-cta-section'
import { homeExtraCopy } from '@/lib/home-extra-i18n'
import { localizedMetadata } from '@/lib/seo-metadata'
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
    icon: Launch,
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
    icon: ServerProxy,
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
  const directLinks = [
    { label: copy.dash, href: 'https://dash.kmerhosting.com' },
    { label: copy.documentation, href: '/docs' },
    { label: copy.systemStatus, href: 'https://status.kmerhosting.com' },
  ] as const
  return (
    <main id="main-content" class="page-main">
      <section class="page-hero help-center__intro" aria-labelledby="help-center-title">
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

      <section class="help-center__choices" aria-label={help.topics}>
        <Grid narrow aria-label={help.topics}>
          <For each={helpChoices}>{({ title, description, href, icon: Icon }, index) => (
            <Column sm={4} md={4} lg={4}>
              <ClickableTile href={href} class="help-center__tile">
                <Icon size={28} aria-hidden="true" />
                <div>
                  <h2>{topics?.[index() * 2] ?? title}</h2>
                  <p>{topics?.[index() * 2 + 1] ?? description}</p>
                </div>
                <ChevronRight size={18} aria-hidden="true" />
              </ClickableTile>
            </Column>
          )}</For>
        </Grid>
      </section>

      <section class="section products-section" aria-labelledby="help-direct-title">
        <Grid>
          <Column sm={4} md={4} lg={5}>
            <h2 id="help-direct-title" class="section__title">{copy.viewAllServices}</h2>
            <p class="section__subtitle">{help.resourcesIntro}</p>
          </Column>
          <Column sm={4} md={4} lg={{ span: 10, offset: 1 }}>
            <Layer class="help-center__direct-links">
              <For each={directLinks}>{({ label, href }) => (
                <Button href={href} kind="tertiary">{label}</Button>
              )}</For>
              <BrevoChatButton label={copy.liveChat} kind="secondary" />
              <Button href="/support">{copy.support}</Button>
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
