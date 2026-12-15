import { For } from 'solid-js'
import { requestLocale } from '@/request'
import type { Metadata } from '@/seo/metadata'
import { applyOverlay, type Overlay } from '@/lib/i18n-overlay'
import slaTranslations from '@/lib/i18n/sla.json'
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
import { localizedMetadata } from '@/lib/seo-metadata'

const baseMetadata: Metadata = {
  title: 'Service Level Agreement',
  description: 'KmerHosting uptime target, maintenance, exclusions and how incidents are handled.',
  alternates: { canonical: 'https://kmerhosting.com/sla' },
  openGraph: {
    title: 'Service Level Agreement',
    description: 'KmerHosting uptime target, maintenance, exclusions and how incidents are handled.',
    url: 'https://kmerhosting.com/sla',
    type: 'website',
  },
}

type SlaCopy = {
  title: string
  intro: string
  terms: Array<[string, string]>
  status: string
  support: string
  updated: string
}

const en: SlaCopy = {
  title: 'Service Level Agreement.',
  intro: 'What we aim for, what is not counted, and what to do when something goes wrong.',
  terms: [
    ['Uptime target', 'We target 88% to 95% monthly availability for Shared Hosting, Reseller Hosting, VPS Hosting (LXC) and Email Hosting.'],
    ['Scheduled maintenance', 'Announced in advance on status.kmerhosting.com and planned for low-traffic hours. It does not count as downtime.'],
    ['Emergency maintenance', 'Urgent security or stability work can happen without notice. We keep it as short as possible.'],
    ['Exclusions', 'Downtime caused by your code, configuration, DNS or resource overuse; suspensions for non-payment or abuse; outages of third parties such as registries or payment networks; events outside our reasonable control.'],
    ['Incidents', 'Ongoing incidents are posted on status.kmerhosting.com. If your service is down and not listed, contact support with the service name and the time it started.'],
    ['Service credits', 'Credits apply only when your order or a written agreement says so.'],
    ['Backups', 'Keep your own copy of important data, even when a backup feature is included.'],
  ],
  status: 'System status',
  support: 'Contact support',
  updated: 'Last updated: November 21, 2026',
}

const fr: SlaCopy = {
  title: 'Accord de niveau de service.',
  intro: 'Notre objectif, ce qui n’est pas compté et que faire en cas de problème.',
  terms: [
    ['Objectif de disponibilité', 'Nous visons 88 % à 95 % de disponibilité mensuelle pour l’hébergement mutualisé, l’hébergement revendeur, les VPS LXC et l’hébergement e-mail.'],
    ['Maintenance planifiée', 'Annoncée à l’avance sur status.kmerhosting.com et prévue aux heures creuses. Elle ne compte pas comme une indisponibilité.'],
    ['Maintenance d’urgence', 'Un travail urgent de sécurité ou de stabilité peut avoir lieu sans préavis. Nous le gardons aussi court que possible.'],
    ['Exclusions', 'Indisponibilité causée par votre code, votre configuration, votre DNS ou un dépassement de ressources ; suspension pour impayé ou abus ; panne d’un tiers comme un registre ou un réseau de paiement ; événements hors de notre contrôle raisonnable.'],
    ['Incidents', 'Les incidents en cours sont publiés sur status.kmerhosting.com. Si votre service est indisponible et non listé, contactez le support avec le nom du service et l’heure du début.'],
    ['Crédits de service', 'Les crédits s’appliquent uniquement lorsque votre commande ou un accord écrit le prévoit.'],
    ['Sauvegardes', 'Gardez votre propre copie des données importantes, même si une fonction de sauvegarde est incluse.'],
  ],
  status: 'État du système',
  support: 'Contacter le support',
  updated: 'Dernière mise à jour : 21 novembre 2026',
}

export default function SlaPage() {
  const locale = requestLocale()
  const copy = locale === 'fr' ? fr : applyOverlay(en, (slaTranslations as Record<string, Overlay>)[locale])
  const prefix = locale === 'en' ? '' : `/${locale}`
  return (
    <main id="main-content" class="page-main">
      <section class="catalog-detail__hero" aria-labelledby="sla-title">
        <Grid>
          <Column sm={4} md={6} lg={10}>
            <h1 id="sla-title" class="catalog-detail__title">{copy.title}</h1>
            <p class="catalog-detail__subtitle">{copy.intro}</p>
            <div class="hero__actions">
              <Button href="https://status.kmerhosting.com" target="_blank" rel="noreferrer">{copy.status}</Button>
              <Button href={`${prefix}/support`} kind="tertiary">{copy.support}</Button>
            </div>
          </Column>
        </Grid>
      </section>

      <section class="section" aria-label={copy.title}>
        <Grid>
          <Column sm={4} md={8} lg={{ span: 12, offset: 0 }}>
            <Layer>
              <StructuredListWrapper aria-label={copy.title}>
                <StructuredListBody>
                  <For each={copy.terms}>{([title, description]) => (
                    <StructuredListRow>
                      <StructuredListCell><strong>{title}</strong></StructuredListCell>
                      <StructuredListCell><p>{description}</p></StructuredListCell>
                    </StructuredListRow>
                  )}</For>
                </StructuredListBody>
              </StructuredListWrapper>
            </Layer>
            <p class="section__subtitle">{copy.updated}</p>
          </Column>
        </Grid>
      </section>
    </main>
  )
}

export function meta(): Metadata {
  return localizedMetadata(baseMetadata)
}
