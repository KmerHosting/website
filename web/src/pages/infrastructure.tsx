import { For } from 'solid-js'
import { requestLocale } from '@/request'
import type { Metadata } from '@/seo/metadata'
import { applyOverlay, type Overlay } from '@/lib/i18n-overlay'
import infrastructureTranslations from '@/lib/i18n/infrastructure.json'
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
import { HomeCtaSection } from '@/components/sections/home-cta-section'
import { homeExtraCopy } from '@/lib/home-extra-i18n'
import { localizedMetadata, pageSeo } from '@/lib/seo-metadata'

const baseMetadata: Metadata = {
  title: 'Infrastructure',
  description: 'The technology and partners behind KmerHosting services, and where your data is hosted.',
  alternates: { canonical: 'https://kmerhosting.com/infrastructure' },
  openGraph: {
    title: 'Infrastructure',
    description: 'The technology and partners behind KmerHosting services, and where your data is hosted.',
    url: 'https://kmerhosting.com/infrastructure',
    type: 'website',
  },
}

type InfrastructureCopy = {
  title: string
  intro: string
  stackTitle: string
  stack: Array<[string, string]>
  locationTitle: string
  location: Array<[string, string]>
  partnersTitle: string
  partnersIntro: string
  partners: Array<[string, string]>
  status: string
  sla: string
}

const en: InfrastructureCopy = {
  title: 'Infrastructure.',
  intro: 'The technology behind KmerHosting services and where your data lives.',
  stackTitle: 'Technology',
  stack: [
    ['Shared and Reseller Hosting', 'CloudLinux, LiteSpeed Enterprise, DirectAdmin or cPanel, free SSL.'],
    ['VPS Hosting (LXC)', 'AMD EPYC processors, NVMe storage, snapshots and a browser terminal.'],
    ['Email Hosting', 'IMAP, SMTP and Roundcube webmail on your own domain.'],
    ['Dashboard and API', 'One account for every service, with a REST API, SDKs and an MCP server.'],
  ],
  locationTitle: 'Data location',
  location: [
    ['Europe', 'Most customer data is hosted in Europe.'],
    ['France, Europe', 'LXC VPS servers.'],
  ],
  partnersTitle: 'Partners',
  partnersIntro: 'Certifications listed here belong to the partner, not to KmerHosting.',
  partners: [
    ['Domains', 'DomainNameAPI, owned by Atak Domain, an ICANN-accredited registrar (IANA 1601).'],
    ['Backend', 'Supabase, SOC 2 Type II.'],
    ['Payments', 'Stripe for cards, PayPal, and Mobile Money (Orange Money, MTN MoMo).'],
  ],
  status: 'System status',
  sla: 'SLA',
}

const fr: InfrastructureCopy = {
  title: 'Infrastructure.',
  intro: 'La technologie derrière les services KmerHosting et l’emplacement de vos données.',
  stackTitle: 'Technologie',
  stack: [
    ['Hébergement mutualisé et revendeur', 'CloudLinux, LiteSpeed Enterprise, DirectAdmin ou cPanel, SSL gratuit.'],
    ['VPS Hosting (LXC)', 'Processeurs AMD EPYC, stockage NVMe, snapshots et terminal dans le navigateur.'],
    ['Hébergement e-mail', 'IMAP, SMTP et webmail Roundcube sur votre propre domaine.'],
    ['Tableau de bord et API', 'Un seul compte pour tous les services, avec API REST, SDK et serveur MCP.'],
  ],
  locationTitle: 'Emplacement des données',
  location: [
    ['Europe', 'La plupart des données clients sont hébergées en Europe.'],
    ['France, Europe', 'Serveurs VPS LXC.'],
  ],
  partnersTitle: 'Partenaires',
  partnersIntro: 'Les certifications citées ici appartiennent au partenaire, pas à KmerHosting.',
  partners: [
    ['Domaines', 'DomainNameAPI, propriété d’Atak Domain, bureau d’enregistrement accrédité ICANN (IANA 1601).'],
    ['Backend', 'Supabase, SOC 2 Type II.'],
    ['Paiements', 'Stripe pour les cartes, PayPal et Mobile Money (Orange Money, MTN MoMo).'],
  ],
  status: 'État du système',
  sla: 'SLA',
}

function InfoSection(props: { id: string; title: string; intro?: string; rows: Array<[string, string]>; alt?: boolean }) {
  return (
    <section data-kh-zone={props.id.replace(/-title$/, '')} class={props.alt ? 'section products-section' : 'section'} aria-labelledby={props.id}>
      <Grid>
        <Column sm={4} md={4} lg={5}>
          <h2 id={props.id} class="section__title">{props.title}</h2>
          {props.intro ? <p class="section__subtitle">{props.intro}</p> : null}
        </Column>
        <Column sm={4} md={4} lg={{ span: 10, offset: 1 }}>
          <Layer>
            <StructuredListWrapper aria-label={props.title}>
              <StructuredListBody>
                <For each={props.rows}>{([name, description]) => (
                  <StructuredListRow>
                    <StructuredListCell><strong>{name}</strong></StructuredListCell>
                    <StructuredListCell><p>{description}</p></StructuredListCell>
                  </StructuredListRow>
                )}</For>
              </StructuredListBody>
            </StructuredListWrapper>
          </Layer>
        </Column>
      </Grid>
    </section>
  )
}

const pageCopy = (locale: string) => (locale === 'fr' ? fr : applyOverlay(en, (infrastructureTranslations as Record<string, Overlay>)[locale]))

export default function InfrastructurePage() {
  const locale = requestLocale()
  const copy = pageCopy(locale)
  const prefix = locale === 'en' ? '' : `/${locale}`
  return (
    <main id="main-content" class="page-main">
      <section data-kh-zone="infrastructure.hero" class="page-hero catalog-detail__hero" aria-labelledby="infrastructure-title">
        <Grid>
          <Column sm={4} md={6} lg={10}>
            <h1 id="infrastructure-title" class="catalog-detail__title">{copy.title}</h1>
            <p class="catalog-detail__subtitle">{copy.intro}</p>
            <div class="hero__actions">
              <Button href="https://status.kmerhosting.com" target="_blank" rel="noreferrer">{copy.status}</Button>
              <Button href={`${prefix}/sla`} kind="tertiary">{copy.sla}</Button>
            </div>
          </Column>
        </Grid>
      </section>
      <InfoSection id="infrastructure-stack" title={copy.stackTitle} rows={copy.stack} />
      <InfoSection id="infrastructure-location" title={copy.locationTitle} rows={copy.location} alt />
      <InfoSection id="infrastructure-partners" title={copy.partnersTitle} intro={copy.partnersIntro} rows={copy.partners} />
      <HomeCtaSection copy={homeExtraCopy(locale)} locale={locale} />
    </main>
  )
}

export function meta(): Metadata {
  return localizedMetadata(baseMetadata, (locale) => { const copy = pageCopy(locale); return pageSeo(locale, copy.title, copy.intro) })
}
