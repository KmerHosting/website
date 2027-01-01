import { For } from 'solid-js'
import { requestLocale } from '@/request'
import type { Metadata } from '@/seo/metadata'
import { commitmentsCopy, commitmentsDate } from '@/lib/commitments-i18n'
import { applyOverlay, type Overlay } from '@/lib/i18n-overlay'
import slaTranslations from '@/lib/i18n/sla.json'
import {
  Button,
  Column,
  Grid,
  Layer,
  StructuredListBody,
  StructuredListCell,
  StructuredListHead,
  StructuredListRow,
  StructuredListWrapper,
} from '@/carbon'
import { localizedMetadata, pageSeo } from '@/lib/seo-metadata'

const baseMetadata: Metadata = {
  title: 'Service Level Agreement',
  description: 'KmerHosting 99.5% monthly availability target, service credits, maintenance and exclusions.',
  alternates: { canonical: 'https://kmerhosting.com/sla' },
  openGraph: {
    title: 'Service Level Agreement',
    description: 'KmerHosting 99.5% monthly availability target, service credits, maintenance and exclusions.',
    url: 'https://kmerhosting.com/sla',
    type: 'website',
  },
}

type SlaCopy = {
  title: string
  intro: string
  terms: Array<[string, string]>
  credits: { availability: string; credit: string; tiers: Array<[string, string]>; rules: Array<[string, string]> }
  status: string
  support: string
}

const en: SlaCopy = {
  title: 'Service Level Agreement.',
  intro: 'What we aim for, what is not counted, and what to do when something goes wrong.',
  terms: [
    ['Uptime target', 'We target 99.5% monthly availability for paid Shared Hosting, Reseller Hosting, VPS Hosting (LXC) and Email Hosting.'],
    ['Scheduled maintenance', 'Announced in advance on status.kmerhosting.com and planned for low-traffic hours. It does not count as downtime.'],
    ['Emergency maintenance', 'Urgent security or stability work can happen without notice. We keep it as short as possible.'],
    ['Exclusions', 'Downtime caused by your code, configuration, DNS or resource overuse; suspensions for non-payment or abuse; outages of domain registries or payment networks; events outside our reasonable control.'],
    ['Incidents', 'Ongoing incidents are posted on status.kmerhosting.com. If your service is down and not listed, contact support with the service name and the time it started.'],
    ['Service credits', 'When a paid service is below the target over a calendar month, you can ask for a credit. It is a share of the monthly price of that service.'],
    ['Backups', 'Keep your own copy of important data, even when a backup feature is included.'],
  ],
  credits: {
    availability: 'Availability in the month',
    credit: 'Credit',
    tiers: [['Below 99.5%', '10%'], ['Below 99%', '25%'], ['Below 95%', '50% (maximum)']],
    rules: [
      ['How to ask', 'Email support@kmerhosting.com within 30 days after the end of the affected month, with the service name and the dates of the outage.'],
      ['How it is paid', 'As KmerHosting account credit, never in cash. A yearly plan counts as 1/12 of its price per month.'],
      ['Free offers', 'Free offers get the same care, but no service credit.'],
      ['Start date', 'These commitments apply from December 24, 2026. They do not apply to earlier months.'],
    ],
  },
  status: 'System status',
  support: 'Contact support',
}

const fr: SlaCopy = {
  title: 'Accord de niveau de service.',
  intro: 'Notre objectif, ce qui n’est pas compté et que faire en cas de problème.',
  terms: [
    ['Objectif de disponibilité', 'Nous visons 99,5 % de disponibilité mensuelle pour l’hébergement mutualisé, l’hébergement revendeur, VPS Hosting (LXC) et l’hébergement e-mail payants.'],
    ['Maintenance planifiée', 'Annoncée à l’avance sur status.kmerhosting.com et prévue aux heures creuses. Elle ne compte pas comme une indisponibilité.'],
    ['Maintenance d’urgence', 'Un travail urgent de sécurité ou de stabilité peut avoir lieu sans préavis. Nous le gardons aussi court que possible.'],
    ['Exclusions', 'Indisponibilité causée par votre code, votre configuration, votre DNS ou un dépassement de ressources ; suspension pour impayé ou abus ; panne d’un registre de domaines ou d’un réseau de paiement ; événements hors de notre contrôle raisonnable.'],
    ['Incidents', 'Les incidents en cours sont publiés sur status.kmerhosting.com. Si votre service est indisponible et non listé, contactez le support avec le nom du service et l’heure du début.'],
    ['Crédits de service', 'Lorsqu’un service payant passe sous l’objectif sur un mois civil, vous pouvez demander un crédit. Il correspond à une part du prix mensuel de ce service.'],
    ['Sauvegardes', 'Gardez votre propre copie des données importantes, même si une fonction de sauvegarde est incluse.'],
  ],
  credits: {
    availability: 'Disponibilité du mois',
    credit: 'Crédit',
    tiers: [['Moins de 99,5 %', '10 %'], ['Moins de 99 %', '25 %'], ['Moins de 95 %', '50 % (maximum)']],
    rules: [
      ['Comment demander', 'Écrivez à support@kmerhosting.com dans les 30 jours après la fin du mois concerné, avec le nom du service et les dates de la panne.'],
      ['Versement', 'En crédit sur votre compte KmerHosting, jamais en argent. Une offre annuelle compte pour 1/12 de son prix par mois.'],
      ['Offres gratuites', 'Les offres gratuites reçoivent le même soin, mais ne donnent pas droit à un crédit.'],
      ['Date d’application', 'Ces engagements s’appliquent à partir du 24 décembre 2026. Ils ne concernent pas les mois précédents.'],
    ],
  },
  status: 'État du système',
  support: 'Contacter le support',
}

// Service credits have their own section with a table; the other terms stay in one list.
const CREDITS = 5

const pageCopy = (locale: string) => (locale === 'fr' ? fr : applyOverlay(en, (slaTranslations as Record<string, Overlay>)[locale]))

export default function SlaPage() {
  const locale = requestLocale()
  const copy = pageCopy(locale)
  const prefix = locale === 'en' ? '' : `/${locale}`
  const [creditsTitle, creditsIntro] = copy.terms[CREDITS]
  const pageData = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: copy.title,
    url: `https://kmerhosting.com${prefix}/sla`,
    inLanguage: locale,
    dateModified: commitmentsDate,
  }
  return (
    <main id="main-content" class="page-main">
      <script type="application/ld+json" innerHTML={JSON.stringify(pageData)} />
      <section data-kh-zone="sla.hero" class="catalog-detail__hero" aria-labelledby="sla-title">
        <Grid>
          <Column sm={4} md={6} lg={10}>
            <h1 id="sla-title" class="catalog-detail__title">{copy.title}</h1>
            <p class="catalog-detail__subtitle">{copy.intro}</p>
            <p class="legal-policy-page__date">{commitmentsCopy(locale).updated}</p>
            <div class="hero__actions">
              <Button href="https://status.kmerhosting.com" target="_blank" rel="noreferrer">{copy.status}</Button>
              <Button href={`${prefix}/support`} kind="tertiary">{copy.support}</Button>
            </div>
          </Column>
        </Grid>
      </section>

      <section data-kh-zone="sla.table" class="section" aria-label={copy.title}>
        <Grid>
          <Column sm={4} md={8} lg={{ span: 12, offset: 0 }}>
            <Layer>
              <StructuredListWrapper aria-label={copy.title}>
                <StructuredListBody>
                  <For each={copy.terms.filter((_, index) => index !== CREDITS)}>{([title, description]) => (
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

      <section data-kh-zone="service-credits" class="section products-section" id="service-credits" aria-labelledby="service-credits-title">
        <Grid>
          <Column sm={4} md={8} lg={{ span: 12, offset: 0 }}>
            <h2 id="service-credits-title" class="section__title">{creditsTitle}</h2>
            <p class="section__subtitle">{creditsIntro}</p>
            <Layer>
              <StructuredListWrapper class="commitment-table" aria-label={creditsTitle}>
                <StructuredListHead>
                  <StructuredListRow head>
                    <StructuredListCell head>{copy.credits.availability}</StructuredListCell>
                    <StructuredListCell head>{copy.credits.credit}</StructuredListCell>
                  </StructuredListRow>
                </StructuredListHead>
                <StructuredListBody>
                  <For each={copy.credits.tiers}>{([availability, credit]) => (
                    <StructuredListRow>
                      <StructuredListCell><strong>{availability}</strong></StructuredListCell>
                      <StructuredListCell>{credit}</StructuredListCell>
                    </StructuredListRow>
                  )}</For>
                </StructuredListBody>
              </StructuredListWrapper>
              <StructuredListWrapper class="commitment-rules" aria-label={creditsTitle}>
                <StructuredListBody>
                  <For each={copy.credits.rules}>{([title, description]) => (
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
    </main>
  )
}

export function meta(): Metadata {
  return localizedMetadata(baseMetadata, (locale) => { const copy = pageCopy(locale); return pageSeo(locale, copy.title, copy.intro) })
}
